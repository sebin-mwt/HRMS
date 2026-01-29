import React,{ useState } from 'react'

function CreateLeaveType(){

  const [name,setName]=useState('')
  const [inshort,setInshort]=useState('')
  const [maxMonthly,setMaxMonthly]=useState('')

  const handleSubmit=async(e)=>{
    e.preventDefault()

    try{

      const token=localStorage.getItem("token")

      const res=await fetch("http://127.0.0.1:8000/admin/create/leave-type",{
        method:"POST",
        headers:{
          "Content-Type":"application/json",
          "Authorization":`Bearer ${token}`
        },
        body:JSON.stringify({ name,inshort,max_monthly_limit:parseInt(maxMonthly) })
      })

      const data=await res.json()

      if(!res.ok){
        alert(data.detail || "Leave type creation failed")
        return
      }

      alert("Leave Type created successfully")
      setName('')
      setInshort('')
      setMaxMonthly('')

    }catch(err){
      alert("Server error")
    }
  }

  return(

    <div className="w-100 d-flex justify-content-center">

      <div className="p-4 border rounded" style={{width:"500px"}}>

        <h4 className="mb-4 text-center">Create Leave Type</h4>

        <form onSubmit={handleSubmit}>

          <div className="mb-3">
            <label className="form-label">Leave Name</label>
            <input type="text" className="form-control" value={name} onChange={(e)=>setName(e.target.value)} required />
          </div>

          <div className="mb-3">
            <label className="form-label">Short Name / Abbreviation</label>
            <input type="text" className="form-control" value={inshort} onChange={(e)=>setInshort(e.target.value)} required />
          </div>

          <div className="mb-3">
            <label className="form-label">Max Leaves per Month</label>
            <input type="number" className="form-control" value={maxMonthly} onChange={(e)=>setMaxMonthly(e.target.value)} required min="1" />
          </div>

          <button type="submit" className="btn btn-primary w-100">Create Leave Type</button>

        </form>

      </div>

    </div>
  )
}

export default CreateLeaveType
