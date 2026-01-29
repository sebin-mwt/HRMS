from fastapi import APIRouter,Depends,HTTPException,status
from app.database import get_db
from sqlalchemy.orm import Session,joinedload
from app.models import User,LeaveType,LeaveApplication,Reporting,WorkSchedule,LeaveStatus,Attendance,LeaveBalance
from app.auth import required_role, get_current_user
from app.schemas import RequestLeave
from datetime import date,timedelta
import calendar
from sqlalchemy import extract

routs = APIRouter(prefix="/staff")

@routs.get("/join-date")
def get_staff_profile(db: Session = Depends(get_db),current_user: User = Depends(get_current_user)):
    
    user = db.query(User).filter(User.id == current_user.id).first()

    return {
        "created": current_user.created_at.date()
    }

#api for addinga new request
@routs.post("/request")
def request_leave(data: RequestLeave,db: Session = Depends(get_db),current_user: User = Depends(required_role("staff"))):

    if data.leave_from_date > data.leave_to_date:
        
        raise HTTPException(status_code=400, detail="Invalid date range")

    leave_type = db.query(LeaveType).filter(LeaveType.id == data.leave_type_id).first()

    if not leave_type:

        raise HTTPException(status_code=404, detail="Invalid leave type")

    # Overlapping leave check

    overlap = db.query(LeaveApplication).filter(LeaveApplication.user_id == current_user.id,
        LeaveApplication.status != LeaveStatus.REJECTED,LeaveApplication.leave_from_date <= data.leave_to_date,
        LeaveApplication.leave_to_date >= data.leave_from_date).first()

    if overlap:

        raise HTTPException(status_code=400, detail="Leave already applied for selected dates")

    days = (data.leave_to_date - data.leave_from_date).days + 1

    # Leave balance check
    balance = db.query(LeaveBalance).filter(LeaveBalance.user_id == current_user.id,LeaveBalance.leave_type_id == data.leave_type_id).first()

    if not balance or balance.remaining < days:

        raise HTTPException(status_code=400, detail="Insufficient leave balance")

    # to check monthly limit

    used_this_month = db.query(LeaveApplication).filter(LeaveApplication.user_id == current_user.id, 
                                                        LeaveApplication.leave_type_id == data.leave_type_id,
                                                        LeaveApplication.status == LeaveStatus.APPROVED, 
                                                        extract("month", LeaveApplication.leave_from_date) == data.leave_from_date.month,
                                                        extract("year", LeaveApplication.leave_from_date) == data.leave_from_date.year ).count()
    
    if used_this_month + days > leave_type.max_monthly_limit:

        raise HTTPException(status_code= 400,detail="Monthly leave limit exceeded")

    new_request = LeaveApplication(user_id=current_user.id,leave_type_id=data.leave_type_id,
        reason_desc=data.reason_desc,leave_from_date=data.leave_from_date,leave_to_date=data.leave_to_date)

    db.add(new_request)
    db.commit()

    return {"message": "Request applied"}

# staff - my leave requests
@routs.get("/my-requests")
def my_requests(db:Session=Depends(get_db),current_user:User=Depends(required_role("staff"))):
    
    my_requests = db.query(LeaveApplication).filter(LeaveApplication.user_id==current_user.id).options(joinedload(LeaveApplication.leave_type)).order_by(LeaveApplication.created_at.desc()).all()

    return my_requests

# get pending requests for approving
@routs.get("/pending-request")
def get_pending_request(db:Session=Depends(get_db),current_user:User=Depends(required_role("staff"))):

    is_manager=db.query(Reporting).filter(Reporting.reporting_to==current_user.id).first()

    if not is_manager:

        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN,detail="You are not a reporting manager")

    pending_req = db.query(LeaveApplication).join(Reporting,Reporting.user_id==LeaveApplication.user_id).filter(Reporting.reporting_to==current_user.id,
        LeaveApplication.status==LeaveStatus.PENDING).options(joinedload(LeaveApplication.user),joinedload(LeaveApplication.leave_type)).all()
    
    return pending_req

# approve leave
@routs.post("/leave/{leave_id}/approve")
def approve_leave(leave_id:int,db:Session=Depends(get_db),current_user:User=Depends(required_role("staff"))):

    leave=db.query(LeaveApplication).options(joinedload(LeaveApplication.leave_type)).filter_by(id=leave_id).first()

    if not leave:
        raise HTTPException(status_code=404,detail="Leave request not found")

    reporting=db.query(Reporting).filter(Reporting.user_id==leave.user_id,Reporting.reporting_to==current_user.id).first()

    if not reporting:

        raise HTTPException(status_code=403,detail="Not authorized")

    if leave.status!=LeaveStatus.PENDING:

        raise HTTPException(400,detail="Leave already processed")

    leave.status=LeaveStatus.APPROVED

    leave.is_resolved=True

    current_date=leave.leave_from_date

    while current_date<=leave.leave_to_date:

        exists=db.query(Attendance).filter(Attendance.user_id==leave.user_id,Attendance.date==current_date).first()

        if not exists:

            db.add(Attendance(user_id=leave.user_id,date=current_date,
                status=leave.leave_type.inshort,application_id=leave.id))
            
        current_date+=timedelta(days=1)

    days=(leave.leave_to_date-leave.leave_from_date).days + 1

    balance=db.query(LeaveBalance).filter(LeaveBalance.user_id==leave.user_id,LeaveBalance.leave_type_id==leave.leave_type_id).first()

    balance.used+=days
    balance.remaining-=days

    db.commit()
    return {"message":"Leave approved"}

# reject leave
@routs.post("/leave/{leave_id}/reject")
def reject_leave(leave_id:int,db:Session=Depends(get_db),current_user:User=Depends(required_role("staff"))):

    leave=db.query(LeaveApplication).filter_by(id=leave_id).first()

    if not leave:
    
        raise HTTPException(status_code=404,detail="Leave request not found")

    reporting=db.query(Reporting).filter(Reporting.user_id==leave.user_id,Reporting.reporting_to==current_user.id).first()

    if not reporting:

        raise HTTPException(status_code=403,detail="Not authorized")

    if leave.status!=LeaveStatus.PENDING:

        raise HTTPException(status_code=400,detail="Leave already processed")

    leave.status=LeaveStatus.REJECTED
    leave.is_resolved=True

    db.commit()
    return {"message":"Leave rejected"}

# staff calendar view
@routs.get("/calendar")
def calendar_view(month: int, year: int, db: Session = Depends(get_db), current_user: User = Depends(required_role("staff"))):

    # 1. Get user's join date
    user = db.query(User).filter(User.id == current_user.id).first()

    if not user:
        raise HTTPException(404, detail="User not found")
    
    start_of_user = user.created_at.date()

    _, days_in_month = calendar.monthrange(year, month)

    today = date.today()

    # 2. Map the user's weekly schedule (e.g., {"Monday": True, "Sunday": False})
    user_schedule = db.query(WorkSchedule).filter(WorkSchedule.user_id == current_user.id).all()
    user_map = {s.day: s.is_working for s in user_schedule}

    # 3. Fetch attendance records for this specific month range
    attendance = db.query(Attendance).filter(Attendance.user_id == current_user.id,
        Attendance.date.between(date(year, month, 1), date(year, month, days_in_month))
    ).all()
    attendance_map = {a.date: a.status for a in attendance}

    result = []

    # 4. Loop through every day of the requested month
    for d in range(1, days_in_month + 1):

        curr_date = date(year, month, d)

        weekday = curr_date.strftime("%A")

        # --- LOGIC HIERARCHY ---
        
        # Priority 1: If the date is before the user joined
        if curr_date < start_of_user:

            status_val = "--"

        # Priority 2: If the date is in the future

        elif curr_date > today:

            status_val = "--"

        # Priority 3: If it's a scheduled non-working day (Weekly Off)
        elif weekday in user_map and not user_map[weekday]:

            status_val = "WO"

        # Priority 4: If there is an actual attendance record (Present, Leave, etc.)
        elif curr_date in attendance_map:

            status_val = attendance_map[curr_date]

        # Priority 5: If it's in the past, they were supposed to work, but no record exists
        else:

            status_val = "AB"

        result.append({
            "date": curr_date, 
            "status": status_val,
            "day_name": weekday
        })

    return result

