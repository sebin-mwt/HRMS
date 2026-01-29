import React,{ useState,useEffect } from 'react'

function LeaveRequest(){

  const [leaveType,setLeaveType]=useState('')
  const [leaveTypes,setLeaveTypes]=useState([])
  const [fromDate,setFromDate]=useState('')
  const [toDate,setToDate]=useState('')
  const [reason,setReason]=useState('')
  const [joinDate, setJoinDate] = useState('')

  const today = new Date().toISOString().split('T')[0]

  useEffect(()=>{

    fetchLeaveTypes()
    fetchStaffCreated()

  },[])

  const fetchLeaveTypes = async () => {
    try{
      const token = localStorage.getItem("token")
      const res = await fetch("http://127.0.0.1:8000/admin/get-leave-types",{ 
        headers:{ "Authorization":`Bearer ${token}` }
      })

      const data = await res.json()
      setLeaveTypes(data.leave_types || [])

      if (data.leave_types?.length > 0) {
        setLeaveType(data.leave_types[0].id)
      }

    }catch(err){
      console.log("Error fetching leave types:",err)
    }
  }

  const fetchStaffCreated = async () => {
    try {
      const token = localStorage.getItem("token")

      const res = await fetch("http://127.0.0.1:8000/staff/join-date", {
        headers: { "Authorization": `Bearer ${token}` }
      })

      const data = await res.json()
      setJoinDate(data.created)   

    } catch (err) {
      console.error("Error fetching staff detail:", err)
    }
  }

  const handleSubmit=async(e)=>{

    e.preventDefault();

    try{

      const token=localStorage.getItem("token")
      const res = await fetch("http://127.0.0.1:8000/staff/request",{
        method:"POST",
        headers:{
          "Content-Type":"application/json",
          "Authorization":`Bearer ${token}`
        },

        body:JSON.stringify({
          leave_type_id:leaveType,
          leave_from_date:fromDate,
          leave_to_date:toDate,
          reason_desc:reason
        })
      })

      const data=await res.json()

      if(!res.ok){
        alert(data.detail || "Leave request failed")
        return
      }

      alert("Leave request submitted")
      setFromDate('')
      setToDate('')
      setReason('')
      setLeaveType(leaveTypes.length>0?leaveTypes[0].id:'')

    }catch(err){
      alert("Server error")
    }
  }

  return(

    <div className="p-4" style={{maxWidth:"500px",width:"100%"}}>
      <h4 className="mb-4 text-center">Apply Leave / WFH</h4>

      <form onSubmit={handleSubmit} className="p-2 border rounded">

        <div className="mb-3">
          <label>Leave Type:</label>
          <select className="form-select" value={leaveType} onChange={(e)=>setLeaveType(e.target.value)} required>

            {leaveTypes.map(l =>
              <option key={l.id} value={l.id}>{l.name}</option>
            )}

          </select>
        </div>

        <div className="mb-3">
          <label>From Date:</label>
         
          <input type="date" className="form-control" value={fromDate} min={joinDate} max={today} onChange={(e)=>setFromDate(e.target.value)} required/>
        </div>

        <div className="mb-3">
          <label>To Date:</label>
          
          <input type="date" className="form-control" value={toDate} min={fromDate || joinDate}  max={today} onChange={(e)=>setToDate(e.target.value)}required/> 
        </div>

        <div className="mb-3">

          <label>Reason:</label>
          <textarea className="form-control" value={reason} onChange={(e)=>setReason(e.target.value)} rows="3"/>
        </div>

        <button type="submit" className="btn btn-primary w-100"> Submit Request </button>

      </form>
    </div>
  )
}

export default LeaveRequest
