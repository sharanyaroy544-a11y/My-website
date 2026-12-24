require("dotenv").config();
const express = require("express");
const cors = require("cors");
const db = require("./db");

const app = express();

app.use(cors());
app.use(express.json());

// Test API
app.get("/", (req, res) => {
    res.send("CarePlus Backend is Running!");
});

// Book Appointment
app.post("/appointments", (req, res) => {

    const {
        name,
        phone,
        doctor,
        date,
        time
    } = req.body;


    if (!name || !phone || !doctor || !date || !time) {
        return res.status(400).json({
            message: "All fields are required"
        });
    }

    if (!/^[0-9]{10}$/.test(phone)) {
        return res.status(400).json({
            message: "Invalid phone number"
        });
    }

    const sql = `
        INSERT INTO appointments
        (patient_name, phone, doctor,
         appointment_date, appointment_time)
        VALUES (?, ?, ?, ?, ?)
    `;

    db.query(
        sql,
        [name, phone, doctor, date, time],
        (err, result) => {

            if (err) {
                return res.status(500).json({
                    message: "Appointment booking failed"
                });
            }

            res.status(201).json({
                message: "Appointment booked successfully!",
                appointmentId: result.insertId
            });
        }
    );
});

// Get All Appointments
app.get("/appointments", (req, res) => {

    const sql = "SELECT * FROM appointments ORDER BY id DESC";

    db.query(sql, (err, results) => {

        if (err) {
            return res.status(500).json({
                message: "Error fetching appointments"
            });
        }

        res.json(results);
    });
});

// Cancel Appointment
app.delete("/appointments/:id", (req, res) => {

    const id = req.params.id;

    const sql = `
        UPDATE appointments
        SET status = 'Cancelled'
        WHERE id = ?
    `;

    db.query(sql, [id], (err, result) => {

        if (err) {
            return res.status(500).json({
                message: "Cancellation failed"
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Appointment not found"
            });
        }

        res.json({
            message: "Appointment cancelled successfully!"
        });
    });
});

// Start Server
 const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});