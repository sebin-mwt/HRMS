import React, { useState, useEffect } from 'react'
import { startOfMonth, endOfMonth, startOfWeek, endOfWeek, addDays, format, isSameMonth, isSameDay } from 'date-fns'

function StaffCalendar() {
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [attendance, setAttendance] = useState({}) // { '2026-01-01': 'AB', ... }

  useEffect(() => {

    const fetchAttendance = async () => {

      try {

        const token = localStorage.getItem("token")
        const month = currentMonth.getMonth() + 1
        const year = currentMonth.getFullYear()

        const res = await fetch(`http://127.0.0.1:8000/staff/calendar?month=${month}&year=${year}`, {

          headers: { "Authorization": `Bearer ${token}` }
        })

        const data = await res.json()

        const attMap = {}

        data.forEach(a => {
          attMap[a.date] = a.status
        })

        setAttendance(attMap)

      } catch (err) {
        console.log("Error fetching calendar:", err)
      }
    }
    fetchAttendance()
  }, [currentMonth])
  
  const nextMonth = () => setCurrentMonth(addDays(endOfMonth(currentMonth), 1))
  const prevMonth = () => setCurrentMonth(addDays(startOfMonth(currentMonth), -1))

  const renderHeader = () => (

    <div className="d-flex justify-content-between align-items-center mb-2">

      <button className="btn btn-sm btn-outline-primary" onClick={prevMonth}>&lt;</button>
      <h5>{format(currentMonth, "MMMM yyyy")}</h5>
      <button className="btn btn-sm btn-outline-primary" onClick={nextMonth}>&gt;</button>

    </div>
  )

  const renderDays = () => {
    const days = []
    const startDate = startOfWeek(startOfMonth(currentMonth))
    for (let i = 0; i < 7; i++) {
      days.push(
        <div key={i} className="border text-center p-1" style={{ flex: 1 }}>{format(addDays(startDate, i), "EEE")}</div>
      )
    }
    return <div className="d-flex">{days}</div>
  }

  const renderCells = () => {

    const monthStart = startOfMonth(currentMonth)
    const monthEnd = endOfMonth(monthStart)
    const startDate = startOfWeek(monthStart)
    const endDate = endOfWeek(monthEnd)
    const rows = []

    let days = []
    let day = startDate
    let formattedDate = ""

    while (day <= endDate) {

      for (let i = 0; i < 7; i++) {

        formattedDate = format(day, "yyyy-MM-dd")
        const status = attendance[formattedDate] || ''
        days.push(
          <div key={day} className={`border p-2`} style={{flex: 1,height: '80px',backgroundColor: isSameMonth(day, monthStart) ? '#fff' : '#f0f0f0'}}>

            <div className="text-muted">{day.getDate()}</div>
            <div className="fw-bold text-center">{status}</div>

          </div>
        )

        day = addDays(day, 1)
      }
      rows.push(<div className="d-flex" key={day}>{days}</div>)
      days = []
    }
    return <div>{rows}</div>
  }

  return (
    <div className="p-3" style={{ maxWidth: "600px", width: "100%"}}>
      {renderHeader()}
      {renderDays()}
      {renderCells()}
    </div>
  )
}

export default StaffCalendar
