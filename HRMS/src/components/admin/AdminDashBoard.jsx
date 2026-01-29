import React,{ useState } from 'react'
import CreateUser from './CreateUser'
import CreateLeaveType from './CreateLeaveType'
import AssignManager from './AssignManager'
import WorkSchedule from './WorkSchedule'
import LeaveBalance from './LeaveBalance'
import "./admindashboard.css"

function AdminDashBoard(){

  const [active,setActive]=useState("createUser")

  const renderComponent=()=>{

    if(active==="createUser") return <CreateUser/>
    if(active==="leaveType") return <CreateLeaveType/>
    if(active==="assignManager") return <AssignManager/>
    if(active==="workSchedule") return <WorkSchedule/>
    if(active==="leaveBalance") return <LeaveBalance/>

    return null
  }

  return(

    <div className="container-fluid mt-3">

      <div className="row">

        {/* LEFT MENU */}
        <div className="col-2 ms-3 border-admin">

          <div className="d-flex flex-column gap-4 mt-3">
      
            <span className={active==="createUser"?"fw-bold text-primary":""} onClick={()=>setActive("createUser")} style={{cursor:"pointer"}}>Create User</span>

            <span className={active==="leaveType"?"fw-bold text-primary":""} onClick={()=>setActive("leaveType")} style={{cursor:"pointer"}}>Create Leave Type</span>

            <span className={active==="assignManager"?"fw-bold text-primary":""} onClick={()=>setActive("assignManager")} style={{cursor:"pointer"}}>Assign Manager</span>

            <span className={active==="workSchedule"?"fw-bold text-primary":""} onClick={()=>setActive("workSchedule")} style={{cursor:"pointer"}}>Set Work Schedule</span>

            <span className={active==="leaveBalance"?"fw-bold text-primary":""} onClick={()=>setActive("leaveBalance")} style={{cursor:"pointer"}}>Set Leave Balance</span>

          </div>

        </div>

        {/* RIGHT CONTENT */}
        <div className="col-9 d-flex justify-content-center align-items-start">

          {renderComponent()}

        </div>


      </div>

    </div>
  )
}

export default AdminDashBoard
