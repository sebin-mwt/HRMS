import React,{ useState } from 'react'

function CreateUser(){

  const [name,setName]=useState('')
  const [email,setEmail]=useState('')
  const [password,setPassword]=useState('')
  const [designation,setDesignation]=useState('')
  const [role,setRole]=useState('staff')

  const handleSubmit=async(e)=>{
    e.preventDefault()

    try{

      const token=localStorage.getItem("token")

      const res=await fetch("http://127.0.0.1:8000/admin/create/user",{
        method:"POST",
        headers:{
          "Content-Type":"application/json",
          "Authorization":`Bearer ${token}`
        },
        body:JSON.stringify({ name,email,password,designation,role })
      })

      const data=await res.json()

      if(!res.ok){
        alert(data.detail || "User creation failed")
        return
      }

      alert("User created successfully")

      setName('')
      setEmail('')
      setPassword('')
      setDesignation('')
      setRole('staff')

    }catch(err){
      alert("Server error")
    }
  }

  return(

    <div className="w-100 d-flex justify-content-center">

      <div className="p-3 border rounded" style={{width:"500px"}}>

        <h4 className="mb-4 text-center">Create User</h4>

        <form onSubmit={handleSubmit}>

          <div className="mb-1">
            <label className="form-label">Name</label>
            <input type="text" className="form-control" value={name} onChange={(e)=>setName(e.target.value)} required />
          </div>

          <div className="mb-1">
            <label className="form-label">Email</label>
            <input type="email" className="form-control" value={email} onChange={(e)=>setEmail(e.target.value)} required />
          </div>

          <div className="mb-1">
            <label className="form-label">Password</label>
            <input type="password" className="form-control" value={password} onChange={(e)=>setPassword(e.target.value)} required />
          </div>

          <div className="mb-1">
            <label className="form-label">Designation</label>
            <input type="text" className="form-control" value={designation} onChange={(e)=>setDesignation(e.target.value)} required />
          </div>

          <div className="mb-2">
            <label className="form-label">Role</label>

            <select className="form-select" value={role} onChange={(e)=>setRole(e.target.value)} required>
              <option value="staff">Staff</option>
              <option value="admin">Admin</option>
            </select>

          </div>

          <button type="submit" className="btn btn-primary w-100">Create User</button>

        </form>

      </div>

    </div>
  )
}

export default CreateUser
