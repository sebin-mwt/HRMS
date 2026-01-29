import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function Login() {

  const [email, setEmail] = useState('');

  const [password, setPassword] = useState('');

  const navigate = useNavigate()

  const handleSubmit = async (e) => {

    e.preventDefault();

    try {

      let res = await fetch("http://127.0.0.1:8000/login", {

        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })

      });

      let data = await res.json();

      if (!res.ok) {

        alert(data.detail || "Login failed");
        setPassword("");
        return;

      }

      localStorage.setItem("token", data.access_token);
      localStorage.setItem("email", data.user_data.email)
      let role = data.user_data.role

      if(role === "admin"){
        navigate('/admin/dashboard');
      }
      else  if(role==="staff"){
        navigate('/staff/dashboard');
      }

      else{
        alert('Invalid Role')
      }
    
    } catch (err) {

      alert(`Error occurred: ${err}`);

    }
  };

  return (

    <div className="d-flex justify-content-center align-items-center vh-100 bg-light">

      <form className="p-4 bg-white rounded shadow" style={{ width: '400px' }} onSubmit={handleSubmit}>

        <h3 className="mb-4 text-center">Login</h3>

        <div className="mb-3">

          <input type="email" className="form-control" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />

        </div>

        <div className="mb-3">

          <input type="password" className="form-control" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>

        <button type="submit" className="btn btn-primary w-100">Login</button>
      </form>
    </div>
  );
}

export default Login;
