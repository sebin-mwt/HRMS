import React from 'react'
import { redirect } from 'react-router-dom'
import { useNavigate } from 'react-router-dom'

function AdminNavbar() {
  
  const navigate = useNavigate()

  function handleLogout(){

    localStorage.removeItem("token")
    navigate('/')

  }

  return (

    <div>

    <nav className="navbar navbar-expand-lg bg-body-tertiary">

    <div className="container">

        <a className="navbar-brand" >Welcome Admin </a>
        
        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarSupportedContent" aria-controls="navbarSupportedContent" aria-expanded="false" aria-label="Toggle navigation">
        <span className="navbar-toggler-icon"></span>

        </button>

        <div className="collapse navbar-collapse" id="navbarSupportedContent">
        <ul className="navbar-nav me-auto mb-2 mb-lg-0">

            <li className="nav-item">
            <a className="nav-link active" aria-current="page" href="/admin/dashboard">Home</a>
            </li>
        
        
        </ul>

        <button className='btn btn-outline-secondary me-3' onClick={handleLogout}>Logout</button>
        
        </div>

    </div>
    </nav>
        
    </div>

  )
}

export default AdminNavbar