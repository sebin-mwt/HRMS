from fastapi import APIRouter,HTTPException,Depends,status
from app.schemas import LeaveTypeIn,ReportingManagerIn,CreateWorkSchedule,RegisterUser,LeaveBalanceIn
from app.database import get_db
from sqlalchemy.orm import Session
from app.models import User,LeaveType,Role,Reporting,WorkSchedule,LeaveBalance
from app.auth import required_role
from app.auth import hash_password , get_current_user

router=APIRouter(prefix="/admin")

# create staff user
@router.post("/create/user")
def create_user(data:RegisterUser,db:Session=Depends(get_db),current_user:User=Depends(required_role("admin"))):

    role=db.query(Role).filter(Role.role==data.role).first()
    
    if not role:
        raise HTTPException(status_code=400,detail="Invalid role")

    if db.query(User).filter(User.email==data.email).first():
        raise HTTPException(status_code=409, detail="Email already exists")

    user=User(
        name=data.name,
        email=data.email,
        password=hash_password(data.password),
        role_id=role.id,
        designation=data.designation
    )

    db.add(user)
    db.commit()
    return {"message":"User created"}

# create leave type
@router.post("/create/leave-type")
def create_leave_type(data:LeaveTypeIn,db:Session=Depends(get_db),current_user:User=Depends(required_role("admin"))):

    if db.query(LeaveType).filter(LeaveType.inshort==data.inshort).first():

        raise HTTPException(status_code=409,detail="Leave type already exists")

    db.add(LeaveType(
        name=data.name,
        inshort=data.inshort,
        max_monthly_limit=data.max_monthly_limit
    ))
    db.commit()
    return {"message":"Leave type created"}

@router.get("/get-users")
def get_users(db: Session = Depends(get_db), current_user=Depends(required_role("admin"))):

    users = db.query(User).join(Role).filter(Role.role != "admin").all()

    result = [
                {
                "id":u.id,
                "name":u.name, 
                "designation":u.designation
                }
            
             for u in users]

    return {"users": result}

# allocate reporting manager
@router.post("/allocate/manager")
def allocate_reporting_manager(data:ReportingManagerIn,db:Session=Depends(get_db),current_user:User=Depends(required_role("admin"))):

    exists=db.query(Reporting).filter(Reporting.user_id==data.user_id).first()

    if exists:
        raise HTTPException(status_code=409, detail="Reporting manager already assigned")

    try:

        new_reporting = Reporting(user_id=data.user_id,
                                  reporting_to=data.reporting_to)
        
        db.add(new_reporting)
        db.commit()
        db.refresh(new_reporting)
        return {"message":"Reporting manager allocated"}

    except:

        db.rollback()
        raise HTTPException(status_code=400 , detail="Failed to add new reporting")

# Get all leave types
@router.get("/get-leave-types")
def get_leave_types(db: Session = Depends(get_db) , current_user : User = Depends(get_current_user)):

    leave_types = db.query(LeaveType).all()

    leave_typ = {"leave_types": 
            [   {
                    "id": lt.id, "name": lt.name,
                  "inshort": lt.inshort, "max_monthly_limit": lt.max_monthly_limit
                } 
                for lt in leave_types ]
            }
    
    # take current user created date for preventing unwanted leave apply..(date before joining)
    return leave_typ

# create work schedule
@router.post("/add/workdays")
def create_work_schedule(data:CreateWorkSchedule,db:Session=Depends(get_db),current_user:User=Depends(required_role("admin"))):

    exists=db.query(WorkSchedule).filter(WorkSchedule.day==data.day,WorkSchedule.user_id==data.user_id).first()

    if exists:
        raise HTTPException(status_code=409,detail="Workday already exists")

    ws=WorkSchedule(
        day=data.day,
        is_working=data.is_working,
        start_time=data.start_time,
        end_time=data.end_time,
        user_id=data.user_id
    )

    db.add(ws)
    db.commit()
    return {"message":"Work schedule added"}

# set leave balance
@router.post("/set/leave-balance")
def set_leave_balance(data:LeaveBalanceIn,db:Session=Depends(get_db),current_user:User=Depends(required_role("admin"))):

    exists=db.query(LeaveBalance).filter(LeaveBalance.user_id==data.user_id,LeaveBalance.leave_type_id==data.leave_type_id).first()

    if exists:
        raise HTTPException(status_code=409, detail="Leave balance already exists")

    db.add(LeaveBalance(user_id=data.user_id,leave_type_id=data.leave_type_id,
                        total=data.total,used=0,remaining=data.total))

    db.commit()

    return {"message":"Leave balance set"}
