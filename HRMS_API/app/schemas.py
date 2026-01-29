from pydantic import BaseModel , EmailStr 
from typing import Optional 
from datetime import date

class RegisterUser(BaseModel):

    name  : str

    email : str

    password  : str

    role : str

    designation : str

class LoginUser(BaseModel):

    email : EmailStr

    password : str

class LeaveTypeIn(BaseModel):

    name : str

    inshort : str

    max_monthly_limit : int

class ReportingManagerIn(BaseModel):

    user_id : int

    reporting_to : int

class CreateWorkSchedule(BaseModel):

    user_id : Optional[int]

    day : str

    is_working : bool

    start_time : str

    end_time : str

class RequestLeave(BaseModel):

    leave_type_id : int

    reason_desc : str

    leave_from_date : date

    leave_to_date : date


class LeaveBalanceIn(BaseModel):
    user_id:int
    leave_type_id:int
    total:int
