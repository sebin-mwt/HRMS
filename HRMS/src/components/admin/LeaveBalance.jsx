import React,{ useState,useEffect } from 'react'

function LeaveBalance(){

  const [users,setUsers]=useState([])
  const [leaveTypes,setLeaveTypes]=useState([])
  const [selectedUser,setSelectedUser]=useState('')
  const [selectedLeave,setSelectedLeave]=useState('')
  const [total,setTotal]=useState('')

  useEffect(()=>{

    const fetchUsersAndLeaves=async()=>{

      try{
        const token=localStorage.getItem("token")
        const resUsers=await fetch("http://127.0.0.1:8000/admin/get-users",{
          headers:{ "Authorization":`Bearer ${token}` }
        })
        const dataUsers=await resUsers.json()
        setUsers(dataUsers.users || [])

        const resLeaves=await fetch("http://127.0.0.1:8000/admin/get-leave-types",{
          headers:{ "Authorization":`Bearer ${token}` }
        })
        const dataLeaves=await resLeaves.json()
        setLeaveTypes(dataLeaves.leave_types || [])
      }catch(err){
        alert("Failed to load users or leave types")
      }
    }
    fetchUsersAndLeaves()
  },[])

  const handleSubmit=async(e)=>{

    e.preventDefault()
    if(!selectedUser || !selectedLeave || !total){
      alert("All fields are required")
      return
    }

    try{
      const token=localStorage.getItem("token")
      const res=await fetch("http://127.0.0.1:8000/admin/set/leave-balance",{
        method:"POST",
        headers:{
          "Content-Type":"application/json",
          "Authorization":`Bearer ${token}`
        },

        body:JSON.stringify({
          user_id:parseInt(selectedUser),
          leave_type_id:parseInt(selectedLeave),
          total:parseInt(total)
        })

      })
      const data=await res.json()
      if(!res.ok){
        alert(data.detail || "Failed to set leave balance")
        return
      }

      alert("Leave balance set successfully")
      setSelectedUser('')
      setSelectedLeave('')
      setTotal('')
      
    }catch(err){
      alert("Server error")
    }
  }

  return(

    <div className="w-100 d-flex justify-content-center">

      <div className="p-4 border rounded" style={{width:"500px"}}>

        <h4 className="mb-4 text-center">Set Leave Balance</h4>

        <form onSubmit={handleSubmit}>

          <div className="mb-3">
            <label className="form-label">Select User</label>
            <select className="form-select" value={selectedUser} onChange={(e)=>setSelectedUser(e.target.value)} required>
              <option value="">--Select User--</option>
              {users.map(u=><option key={u.id} value={u.id}>{u.name} ({u.designation})</option>)}
            </select>
          </div>

          <div className="mb-3">
            <label className="form-label">Select Leave Type</label>
            <select className="form-select" value={selectedLeave} onChange={(e)=>setSelectedLeave(e.target.value)} required>
              <option value="">--Select Leave Type--</option>
              {leaveTypes.map(l=><option key={l.id} value={l.id}>{l.name} ({l.inshort})</option>)}
            </select>
          </div>

          <div className="mb-3">
            <label className="form-label">Total Leaves</label>
            <input type="number" className="form-control" value={total} onChange={(e)=>setTotal(e.target.value)} required />
          </div>

          <button type="submit" className="btn btn-primary w-100">Set Leave Balance</button>

        </form>

      </div>

    </div>
  )
}

export default LeaveBalance
