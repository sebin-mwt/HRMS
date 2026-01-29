import React,{ useState,useEffect } from 'react'

function PendingRequests(){

  const [requests,setRequests]=useState([])

  const fetchRequests = async ()=>{

    try{

      const token=localStorage.getItem("token")
      const res=await fetch("http://127.0.0.1:8000/staff/pending-request",{
        headers:{ "Authorization":`Bearer ${token}` }
      })
      const data=await res.json()
      setRequests(data)
      console.log(data)

    }catch(err){
      console.log("Error fetching pending requests:",err)
    }
  }

  useEffect(()=>{
    fetchRequests()
  },[])

  const handleAction=async(id,action)=>{
    try{
      const token=localStorage.getItem("token")
      const res=await fetch(`http://127.0.0.1:8000/staff/leave/${id}/${action}`,{
        method:"POST",
        headers:{ "Authorization":`Bearer ${token}` }
      })
      const data=await res.json()
      if(!res.ok){
        alert(data.detail || "Action failed")
        return
      }
      alert(`Request ${action}d successfully`)
      fetchRequests()
    }catch(err){
      alert("Server error")
    }
  }

  return(
    <div className="p-4" style={{width:"100%"}}>
      <h4 className="mb-4 text-center">Pending Leave Requests</h4>
      <table className="table table-bordered">
        <thead>
          <tr>
            <th>Employee</th>
            <th>Leave Type</th>
            <th>From</th>
            <th>To</th>
            <th>Reason</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {requests.length>0 ? requests.map(r=>(
            <tr key={r.id}>
              <td>{r.user?.name}</td>
              <td>{r.leave_type?.name}</td>
              <td>{r.leave_from_date}</td>
              <td>{r.leave_to_date}</td>
              <td>{r.reason_desc}</td>
              <td>
                <button className="btn btn-success btn-sm me-2" onClick={()=>handleAction(r.id,"approve")}>Approve</button>
                <button className="btn btn-danger btn-sm" onClick={()=>handleAction(r.id,"reject")}>Reject</button>
              </td>
            </tr>
          )):<tr><td colSpan="6" className="text-center">No pending requests</td></tr>}
        </tbody>
      </table>
    </div>
  )
}

export default PendingRequests
