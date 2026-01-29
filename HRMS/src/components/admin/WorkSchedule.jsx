import React,{ useState,useEffect } from 'react'

function WorkSchedule(){

  const [users,setUsers]=useState([])
  const [selectedUser,setSelectedUser]=useState('')
  const [day,setDay]=useState('Monday')
  const [isWorking,setIsWorking]=useState(true)
  const [startTime,setStartTime]=useState('')
  const [endTime,setEndTime]=useState('')

  const daysOfWeek=["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"]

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
    e.preventDefault()
  
    try{
      const token=localStorage.getItem("token")
      const res=await fetch("http://127.0.0.1:8000/admin/add/workdays",{
        method:"POST",
        headers:{
          "Content-Type":"application/json",
          "Authorization":`Bearer ${token}`
        },
        body:JSON.stringify({
          user_id:parseInt(selectedUser),
          day,
          is_working:isWorking,
          start_time:startTime,
          end_time:endTime
        })
      })
      const data=await res.json()
      if(!res.ok){
        alert(data.detail || "Failed to set work schedule")
        return
      }
      alert("Work schedule set successfully")
      setSelectedUser('')
      setDay('Monday')
      setIsWorking(true)
      setStartTime('')
      setEndTime('')
    }catch(err){
      alert("Server error")
    }
  }

  return(

    <div className="w-100 d-flex justify-content-center">

      <div className="p-4 border rounded" style={{width:"500px"}}>

        <h4 className="mb-1 text-center">Set Working Days & Hours</h4>

        <form onSubmit={handleSubmit}>

          <div className="mb-3">
            <label className="form-label">Select User</label>
            <select className="form-select" value={selectedUser} onChange={(e)=>setSelectedUser(e.target.value)} required>
              <option value="">--Select User--</option>
              {users.map(u=><option key={u.id} value={u.id}>{u.name} ({u.designation})</option>)}
            </select>
          </div>

          <div className="mb-2">
            <label className="form-label">Select Day</label>
            <select className="form-select" value={day} onChange={(e)=>setDay(e.target.value)} required>
              {daysOfWeek.map(d=><option key={d} value={d}>{d}</option>)}
            </select>
          </div>

          <div className="mb-2">
            <label className="form-label">Is Working Day?</label>
            <select className="form-select" value={isWorking} onChange={(e)=>setIsWorking(e.target.value==="true")}>
              <option value={true}>Yes</option>
              <option value={false}>No</option>
            </select>
          </div>

          <div className="mb-2">
            <label className="form-label">Start Time</label>
            <input type="time" className="form-control" value={startTime} onChange={(e)=>setStartTime(e.target.value)}  />
          </div>

          <div className="mb-1">
            <label className="form-label">End Time</label>
            <input type="time" className="form-control" value={endTime} onChange={(e)=>setEndTime(e.target.value)}  />
          </div>

          <button type="submit" className="btn btn-primary w-100">Set Work Schedule</button>

        </form>

      </div>

    </div>
  )
}

export default WorkSchedule
