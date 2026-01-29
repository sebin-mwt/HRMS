import React,{ useState,useEffect } from 'react'

function MyRequests(){

  const [requests,setRequests]=useState([])

  useEffect(()=>{
    const fetchRequests = async () => {
      try{
        const token=localStorage.getItem("token")
        const res=await fetch("http://127.0.0.1:8000/staff/my-requests",{
          headers:{ "Authorization":`Bearer ${token}` }
        })
        const data=await res.json()
        setRequests(data)
        
      }catch(err){
        console.log("Error fetching requests:",err)
      }
    }
    fetchRequests()
  },[])

  return(
    <div className="p-4" style={{width:"100%"}}>
      <h4 className="mb-4 text-center">My Leave Requests</h4>


      <div style={{maxHeight :"300px", width:"auto" , overflowY:"scroll"}}>

          <table className="table table-bordered">
            <thead>
              <tr>
                <th>Leave Type</th>
                <th>From</th>
                <th>To</th>
                <th>Status</th>
                <th>Reason</th>
              </tr>
            </thead>
            <tbody>
              {requests.length>0 ? requests.map(r=>(
                <tr key={r.id}>
                  <td>{r.leave_type?.name}</td>
                  <td>{r.leave_from_date}</td>
                  <td>{r.leave_to_date}</td>
                  <td>{r.status}</td>
                  <td>{r.reason_desc}</td>
                </tr>
              )):<tr><td colSpan="5" className="text-center">No requests found</td></tr>}
            </tbody>
          </table>
          
      </div>
    </div>
  )
}

export default MyRequests
