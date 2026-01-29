import React,{ useState,useEffect } from 'react'

function AssignManager(){

  const [users,setUsers]=useState([])
  const [staffId,setStaffId]=useState('')
  const [managerId,setManagerId]=useState('')

  useEffect(()=>{

    const fetchUsers=async()=>{

      try{

        const token=localStorage.getItem("token")
        const res=await fetch("http://127.0.0.1:8000/admin/get-users",{
          headers:{ "Authorization":`Bearer ${token}` }
        })

        const data=await res.json()
        setUsers(data.users || [])

      }catch(err){
        alert("Failed to load users")
      }

    }
    fetchUsers()
  },[])

  const handleSubmit=async(e)=>{

    e.preventDefault();

    if(staffId===managerId){

      alert("Staff and Manager cannot be same")
      return

    }

    try{
      const token=localStorage.getItem("token")
      const res=await fetch("http://127.0.0.1:8000/admin/allocate/manager",{
        method:"POST",
        headers:{
          "Content-Type":"application/json",
          "Authorization":`Bearer ${token}`
        },

        body:JSON.stringify({ user_id:parseInt(staffId), reporting_to:parseInt(managerId) })

      })

      const data=await res.json()

      if(!res.ok){
        alert(data.detail || "Failed to allocate manager")
        return
      }

      alert("Reporting manager allocated successfully")
      setStaffId('')
      setManagerId('')
      
    }catch(err){
      alert("Server error")
    }
  }

  return(

    <div className="w-100 d-flex justify-content-center">

      <div className="p-4 border rounded" style={{width:"500px"}}>

        <h4 className="mb-4 text-center">Assign Reporting Manager</h4>

        <form onSubmit={handleSubmit}>

          <div className="mb-3">
            <label className="form-label">Select Staff</label>
            <select className="form-select" value={staffId} onChange={(e)=>setStaffId(e.target.value)} required>
              <option value="">--Select Staff--</option>
              {users.map(u=><option key={u.id} value={u.id}>{u.name} ({u.designation})</option>)}
            </select>
          </div>

          <div className="mb-3">
            <label className="form-label">Select Manager</label>
            <select className="form-select" value={managerId} onChange={(e)=>setManagerId(e.target.value)} required>
              <option value="">--Select Manager--</option>
              {users.map(u=><option key={u.id} value={u.id}>{u.name} ({u.designation})</option>)}
            </select>
          </div>

          <button type="submit" className="btn btn-primary w-100">Allocate Manager</button>

        </form>

      </div>

    </div>
  )
}

export default AssignManager
