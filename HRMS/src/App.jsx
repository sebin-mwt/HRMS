import React from 'react'
import { BrowserRouter as Router , Routes , Route } from 'react-router-dom'
import Login from './components/Login'
import AdminDashBoard from './components/admin/AdminDashBoard'
import AdminNavbar from './components/admin/AdminNavbar'
import StaffNavbar from './components/staff/StaffNavbar'
import StaffDashBoard from './components/staff/StaffDashBoard'

function App() {

  return (

    <div>

      <Router>

        <Routes>

          <Route path='/' element={
            <>
              <Login/>
            </>
          } />

        
          <Route path='/admin/dashboard' element={

            <>
            <AdminNavbar/>
            <AdminDashBoard/>
            </>
  
          } />

           <Route path='/staff/dashboard' element={

            <>

            <StaffNavbar/>
            <StaffDashBoard/>

            </>

          } />
          
        </Routes>

      </Router>

    </div>
  )
}

export default App