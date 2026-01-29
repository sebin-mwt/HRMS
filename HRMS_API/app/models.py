from app.database import Base
from sqlalchemy import String,Column , Integer, ForeignKey ,DateTime, func , Boolean , Date ,Enum
from sqlalchemy.orm import relationship
from enum import Enum as PyEnum


class LeaveStatus(PyEnum):

    PENDING = "PENDING"
    APPROVED = "APPROVED"
    REJECTED = "REJECTED"
    

class AttendanceStatus(PyEnum):
    AB = "AB"
    WO = "WO"
    WFH = "WFH"
    CL = "CL"
    SL = "SL"
    PL = "PL"

class Role(Base):

    __tablename__ = "roles"

    id = Column(Integer , primary_key=True , autoincrement=True)

    role = Column(String , unique=True , nullable=False)

    #relationships

    users = relationship("User" , back_populates="role")

class User(Base):

    __tablename__ = "users"

    id = Column(Integer , primary_key=True , autoincrement=True )

    name = Column(String , nullable=False)

    email = Column(String , unique=True ,nullable=False)

    password = Column(String , nullable=False)

    role_id = Column(Integer , ForeignKey("roles.id") , nullable=False)

    designation = Column(String , nullable=False)

    created_at = Column(DateTime(timezone=True) , server_default= func.now())

    # relationships

    role = relationship("Role" , back_populates = "users" )

    report_by = relationship("Reporting",foreign_keys="Reporting.user_id",back_populates="user")

    report_to = relationship("Reporting",foreign_keys="Reporting.reporting_to",back_populates="report_user")

    leave = relationship("LeaveApplication", back_populates="user")

    attendance = relationship("Attendance",back_populates="user")

    workschedule = relationship("WorkSchedule",back_populates="user")

    balance = relationship("LeaveBalance" ,back_populates="user")


class Reporting(Base):

    __tablename__ = "reportings"

    id = Column(Integer, primary_key=True ,  autoincrement=True)

    user_id = Column(Integer,ForeignKey("users.id") , unique=True, nullable=False)

    reporting_to = Column(Integer, ForeignKey("users.id") )

    # relationships

    user = relationship("User",foreign_keys=[user_id],back_populates="report_by")

    report_user = relationship("User",foreign_keys=[reporting_to],back_populates="report_to")
    6
class LeaveType(Base):

    __tablename__ ="leave_types"

    id = Column(Integer , primary_key=True , autoincrement=True)

    name = Column(String , unique=True , nullable=False)

    inshort = Column(String , unique= True , nullable=False)

    max_monthly_limit = Column(Integer, nullable=False)


    # relationship

    application = relationship("LeaveApplication",back_populates="leave_type")

    leave_balance = relationship("LeaveBalance", back_populates="leave_type")

class LeaveApplication(Base):

    __tablename__= "leave_application"

    id = Column(Integer , primary_key=True , autoincrement= True)

    user_id = Column(Integer , ForeignKey("users.id") , nullable=False)

    leave_type_id = Column(Integer , ForeignKey("leave_types.id") , nullable=False)

    reason_desc = Column(String)

    leave_from_date = Column(Date) 

    leave_to_date =  Column(Date)

    status = Column(Enum(LeaveStatus) , default= LeaveStatus.PENDING )

    is_resolved = Column(Boolean ,default=False)

    created_at = Column(DateTime(timezone=True) , server_default=func.now())

    # relationship

    user = relationship("User" , back_populates="leave")

    leave_type = relationship("LeaveType", back_populates="application")

    attendance = relationship("Attendance" ,back_populates="application" , cascade="all ,delete-orphan")

class Attendance(Base):

    __tablename__ = "attendances"

    id = Column(Integer, primary_key=True)

    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    date = Column(Date, nullable=False)

    status = Column(Enum(AttendanceStatus) , default=AttendanceStatus.AB, nullable=False)

    application_id = Column(Integer, ForeignKey("leave_application.id"), nullable=True)

    # relationship

    application = relationship("LeaveApplication" , back_populates="attendance")

    user = relationship("User", back_populates="attendance")


class WorkSchedule(Base):

    __tablename__ = "work_schedules"

    id = Column(Integer, primary_key=True)

    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)  

    day = Column(String, nullable=False)  

    is_working = Column(Boolean, default=True)

    start_time = Column(String) 

    end_time = Column(String)   

    # relationship

    user = relationship("User", back_populates="workschedule")

class LeaveBalance(Base):

    __tablename__ = "leave_balances"

    id = Column(Integer, primary_key=True)

    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    leave_type_id = Column(Integer, ForeignKey("leave_types.id"), nullable=False)

    total = Column(Integer, nullable=False)

    used = Column(Integer, default=0)

    remaining = Column(Integer, nullable=False)

    # relationship

    leave_type = relationship("LeaveType" ,back_populates="leave_balance")

    user = relationship( "User", back_populates= "balance")