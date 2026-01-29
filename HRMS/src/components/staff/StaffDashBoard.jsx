import React,{ useState,useEffect } from 'react'
import LeaveRequest from './LeaveRequest '
import MyRequests from './MyRequests '
import StaffCalendar from './StaffCalendar '
import PendingRequests from './PendingRequests '
import "./staffdashboard.css"

function StaffDashBoard(){

  const [active,setActive]=useState("calendar")
  const [isManager,setIsManager]=useState(false)

  // check if current user is manager
  useEffect(()=>{

    const checkManager = async () => {
      try {
        const token = localStorage.getItem("token")

        const res = await fetch("http://127.0.0.1:8000/staff/pending-request",{
          method:"GET",
          headers:{
            "Authorization":`Bearer ${token}`
          }
        })

        const data = await res.json()

        if(Array.isArray(data) && data.length>=0){
          setIsManager(true)
        } else {
          setIsManager(false)
        }

      } catch(err) {
        console.log("Error checking manager:",err)
        setIsManager(false)
      }
    }

    checkManager()

  },[])

  const renderComponent=()=>{

    if(active==="leaveRequest") return <LeaveRequest/>
    if(active==="myRequests") return <MyRequests/>
    if(active==="calendar") return <StaffCalendar/>
    if(active==="pendingRequests") return <PendingRequests/>

    return null
  }

  return(

    <div className="container-fluid mt-3">

      <div className="row">

        {/* LEFT MENU */}
        <div className="col-2 ms-3 border-admin">

          <div className="d-flex flex-column gap-4 mt-3">

            <span className={active==="calendar"?"fw-bold text-primary":""} onClick={()=>setActive("calendar")} style={{cursor:"pointer"}}>My Calendar</span>

            <span className={active==="leaveRequest"?"fw-bold text-primary":""} onClick={()=>setActive("leaveRequest")} style={{cursor:"pointer"}}>Apply Leave / WFH</span>

            <span className={active==="myRequests"?"fw-bold text-primary":""} onClick={()=>setActive("myRequests")} style={{cursor:"pointer"}}>My Requests</span>

            {isManager && 
              <span className={active==="pendingRequests"?"fw-bold text-primary":""} onClick={()=>setActive("pendingRequests")} style={{cursor:"pointer"}}>Requests Pending</span>
            }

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

export default StaffDashBoard
