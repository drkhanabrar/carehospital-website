"use strict";

/* ==========================================================
   APPOINTMENT BOOKING
   Handles:
   - Department -> Doctor linking
   - Minimum bookable date + generated time slots
   - Removing past time slots / blocking Sundays
   - Form validation
   - Building the WhatsApp message & confirmation modal
   - "Book with this department/doctor" quick-fill buttons
   ========================================================== */

document.addEventListener("DOMContentLoaded", () => {

    // 🌐 messages follow the language chosen on the site (js/i18n.js); unknown strings stay in English
    const T = (str) => (window.CARE && window.CARE.i18n && window.CARE.i18n.t) ? window.CARE.i18n.t(str) : str;
    // "2026-12-06" from a date box is read as a LOCAL day (new Date("yyyy-mm-dd") would be read as UTC midnight)
    const localDay = (v) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ""); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : new Date(v); };
    /* A7: every date on the site is written dd/mm/yyyy */
    const ddmmyyyy = (v) => { const d = localDay(v); if (isNaN(d)) return String(v || ""); const p = (n) => String(n).padStart(2, "0"); return p(d.getDate()) + "/" + p(d.getMonth() + 1) + "/" + d.getFullYear(); };
    const siteLang = () => { try { return (window.CARE && window.CARE.i18n && window.CARE.i18n.get()) || "en"; } catch (e) { return "en"; } };

    /* A6: the WhatsApp text is a short request from the patient, in the language chosen on the site */
    const WA = {
        en: { hi: "Hello CARE Hospital, I would like to book an appointment.", name: "Name", mob: "Mobile", dept: "Department", doc: "Doctor", date: "Date", time: "Time", prob: "Problem", end: "Please confirm the time. Thank you." },
        hi: { hi: "नमस्ते CARE हॉस्पिटल, मुझे अपॉइंटमेंट चाहिए।", name: "नाम", mob: "मोबाइल", dept: "विभाग", doc: "डॉक्टर", date: "तारीख", time: "समय", prob: "तकलीफ़", end: "कृपया समय पक्का करके बताइए। धन्यवाद।" },
        mr: { hi: "नमस्कार CARE हॉस्पिटल, मला अपॉइंटमेंट हवी आहे.", name: "नाव", mob: "मोबाइल", dept: "विभाग", doc: "डॉक्टर", date: "तारीख", time: "वेळ", prob: "त्रास", end: "कृपया वेळ पक्की करून कळवा. धन्यवाद." },
        ur: { hi: "السلام علیکم CARE ہسپتال، مجھے اپائنٹمنٹ چاہیے۔", name: "نام", mob: "موبائل", dept: "شعبہ", doc: "ڈاکٹر", date: "تاریخ", time: "وقت", prob: "تکلیف", end: "براہ کرم وقت پکا کر کے بتائیں۔ شکریہ۔" }
    };
    const waMessage = (o) => {
        const w = WA[siteLang()] || WA.en;
        return [w.hi, "",
            w.name + ": " + o.name,
            w.mob + ": " + o.mobile,
            w.dept + ": " + T(o.dept),
            w.doc + ": " + T(o.doctor),
            w.date + ": " + ddmmyyyy(o.date),
            w.time + ": " + o.time]
            .concat(o.problem ? [w.prob + ": " + o.problem] : [])
            .concat(["", w.end]).join("\n");
    };

    const appointmentForm = document.getElementById("appointmentForm");
    if (!appointmentForm) return;

    const departmentSelect = document.getElementById("department");
    const doctorSelect = document.getElementById("doctor");
    const appointmentDate = document.getElementById("appointmentDate");
    const appointmentTime = document.getElementById("appointmentTime");
    const appointmentMessage = document.getElementById("appointmentMessage");
    const bookButton = appointmentForm.querySelector(".btn-primary");

    const appointmentModal = document.getElementById("appointmentModal");
    const appointmentModalClose = document.getElementById("appointmentModalClose");
    const continueWhatsApp = document.getElementById("continueWhatsApp");
    const editAppointment = document.getElementById("editAppointment");

    let whatsappURL = "";

    /* ==========================================================
       DEPARTMENT -> DOCTOR LINKING
    ========================================================== */

    const doctors = {

        "ENT": [
            "Dr. Abrar Khan"
        ],

        "Maternity Care": [
            "Dr. Zainab Khan"
        ],

        "Gynaecology": [
            "Dr. Zainab Khan"
        ],

        "Diagnostics & Laboratory": [
            "Dr. Abrar Khan",
            "Dr. Zainab Khan"
        ],

        "Skin, Hair & Unani Care": [
            "Dr. Zainab Khan"
        ],

        "General Consultation": [
            "Dr. Abrar Khan",
            "Dr. Zainab Khan"
        ]
    };

    if (departmentSelect && doctorSelect) {

        departmentSelect.addEventListener("change", function () {

            const selectedDepartment = this.value;

            doctorSelect.innerHTML = "";

            if (!doctors[selectedDepartment]) {
                doctorSelect.innerHTML = '<option value="">' + T("Select Doctor") + '</option>';
                return;
            }

            if (doctors[selectedDepartment].length > 1) {
                doctorSelect.insertAdjacentHTML(
                    "afterbegin",
                    '<option value="" selected>' + T("Select Doctor") + '</option>'
                );
            }

            doctors[selectedDepartment].forEach((doctor) => {
                const option = document.createElement("option");
                option.value = doctor;
                option.textContent = doctor;
                doctorSelect.appendChild(option);
            });

            // If there's only one doctor for this department, select it automatically.
            if (doctors[selectedDepartment].length === 1) {
                doctorSelect.selectedIndex = 0;
            }
        });
    }

    /* ==========================================================
       MINIMUM BOOKABLE DATE
    ========================================================== */

    if (appointmentDate) {

        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, "0");
        const day = String(today.getDate()).padStart(2, "0");

        appointmentDate.min = `${year}-${month}-${day}`;
    }

    /* ==========================================================
       TIME SLOTS (11:30 AM - 9:00 PM, every 15 minutes)
       Clinic hours per the practice's own listing: Mon-Sat 11:30 AM - 9:00 PM,
       Sunday emergency only (Sundays are blocked separately below).
    ========================================================== */

    function generateTimeSlots() {

        if (!appointmentTime) return;

        appointmentTime.innerHTML = '<option value="">' + T("Select Time") + '</option>';

        let startHour = 11;
        let startMinute = 30;
        const endHour = 21;
        const endMinute = 0;

        while (startHour < endHour || (startHour === endHour && startMinute <= endMinute)) {

            const period = startHour >= 12 ? "PM" : "AM";
            let displayHour = startHour % 12;
            if (displayHour === 0) displayHour = 12;

            const displayMinute = String(startMinute).padStart(2, "0");
            const label = `${displayHour}:${displayMinute} ${period}`;
            const value = `${String(startHour).padStart(2, "0")}:${displayMinute}`;

            const option = document.createElement("option");
            option.value = value;
            option.textContent = label;
            appointmentTime.appendChild(option);

            startMinute += 15;
            if (startMinute >= 60) {
                startMinute = 0;
                startHour++;
            }
        }
    }

    function updateAvailableTimeSlots() {

        if (!appointmentDate || !appointmentTime) return;

        generateTimeSlots();

        if (!appointmentDate.value) return;

        const today = new Date();
        const selectedDate = localDay(appointmentDate.value);
        const isToday = selectedDate.toDateString() === today.toDateString();

        if (!isToday) return;

        const cutoff = new Date(today.getTime() + 30 * 60000);

        [...appointmentTime.options].forEach((option, index) => {

            if (index === 0) return;

            const [hour, minute] = option.value.split(":").map(Number);
            const slotTime = new Date();
            slotTime.setHours(hour, minute, 0, 0);

            if (slotTime <= cutoff) option.remove();
        });

        if (appointmentTime.options.length === 1) {
            const noSlot = document.createElement("option");
            noSlot.textContent = T("No slots available today");
            noSlot.value = "";
            appointmentTime.appendChild(noSlot);
        }
    }

    generateTimeSlots();

    /* ==========================================================
       SUNDAY CLOSURE + REFRESH SLOTS ON DATE CHANGE
    ========================================================== */

    if (appointmentDate) {

        appointmentDate.addEventListener("change", function () {

            updateAvailableTimeSlots();

            const day = localDay(this.value).getDay();
            const isSunday = day === 0;

            if (appointmentTime) appointmentTime.disabled = isSunday;
            if (bookButton) bookButton.disabled = isSunday;

            if (appointmentMessage) {
                appointmentMessage.textContent = isSunday
                    ? T("Regular OPD is closed on Sundays. Emergency services are available 24×7. Please call +91 9370111449.")
                    : "";
            }
        });
    }

    /* ==========================================================
       CONFIRMATION MODAL
    ========================================================== */

    function openAppointmentModal() {

        if (!appointmentModal) return;

        const set = (id, value) => {
            const el = document.getElementById(id);
            if (el) el.textContent = value;
        };

        set("summaryPatient", document.getElementById("patientName")?.value.trim() || "");
        set("summaryDepartment", departmentSelect?.value || "");
        set("summaryDoctor", doctorSelect?.value || "");

        set("summaryDate", appointmentDate?.value ? ddmmyyyy(appointmentDate.value) : "");

        set("summaryTime", appointmentTime?.options[appointmentTime.selectedIndex]?.text || "");
        set("summaryMobile", document.getElementById("mobileNumber")?.value || "");

        appointmentModal.classList.add("active");
    }

    function closeAppointmentModal() {
        if (appointmentModal) appointmentModal.classList.remove("active");
    }

    if (appointmentModalClose) {
        appointmentModalClose.addEventListener("click", closeAppointmentModal);
    }

    if (appointmentModal) {
        appointmentModal.addEventListener("click", (e) => {
            if (e.target === appointmentModal) closeAppointmentModal();
        });
    }

    if (editAppointment) {
        editAppointment.addEventListener("click", closeAppointmentModal);
    }

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && appointmentModal?.classList.contains("active")) {
            closeAppointmentModal();
        }
    });

    /* ==========================================================
       FORM VALIDATION + SUBMIT
    ========================================================== */

    appointmentForm.addEventListener("submit", function (e) {

        e.preventDefault();

        const patientName = document.getElementById("patientName")?.value.trim() || "";
        const mobileNumber = document.getElementById("mobileNumber")?.value.trim() || "";
        const department = departmentSelect?.value || "";
        const doctor = doctorSelect?.value || "";
        const date = appointmentDate?.value || "";
        const time = appointmentTime?.value || "";

        // Reset previous validation state
        document.querySelectorAll(".error-message").forEach((el) => (el.textContent = ""));
        document.querySelectorAll(".input-error").forEach((el) => el.classList.remove("input-error"));
        document.querySelectorAll(".input-success").forEach((el) => el.classList.remove("input-success"));

        let valid = true;

        const validateField = (field, isValid, errorId, message) => {

            const errorEl = document.getElementById(errorId);

            if (!isValid) {
                if (errorEl) errorEl.textContent = message;
                field?.classList.add("input-error");
                valid = false;
            } else {
                field?.classList.add("input-success");
            }
        };

        validateField(
            document.getElementById("patientName"),
            patientName.length >= 3,
            "patientNameError",
            T("Please enter at least 3 characters.")
        );

        validateField(
            document.getElementById("mobileNumber"),
            /^[0-9]{10}$/.test(mobileNumber),
            "mobileNumberError",
            T("Please enter a valid 10-digit mobile number.")
        );

        validateField(departmentSelect, department !== "", "departmentError", T("Please select a department."));
        validateField(doctorSelect, doctor !== "", "doctorError", T("Please select a doctor."));
        validateField(appointmentDate, date !== "", "appointmentDateError", T("Please select an appointment date."));
        validateField(appointmentTime, time !== "", "appointmentTimeError", T("Please select an appointment time."));

        if (!valid) return;

        const problem = document.getElementById("problem")?.value.trim() || "";

        const [hours, minutes] = time.split(":");
        const timeObject = new Date();
        timeObject.setHours(+hours, +minutes, 0, 0);

        const formattedTime = timeObject.toLocaleTimeString("en-IN", {
            hour: "numeric", minute: "2-digit", hour12: true
        }).toUpperCase();

        const whatsappMessage = waMessage({ name: patientName, mobile: mobileNumber, dept: department, doctor, date, time: formattedTime, problem });

        const whatsappNumber = "919370111449";
        whatsappURL = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`;

        openAppointmentModal();
    });

    if (continueWhatsApp) {

        continueWhatsApp.addEventListener("click", () => {

            if (!whatsappURL) return;

            window.open(whatsappURL, "_blank");
            closeAppointmentModal();

            appointmentForm.reset();

            if (doctorSelect) doctorSelect.innerHTML = '<option value="">' + T("Select Doctor") + '</option>';

            generateTimeSlots();

            if (appointmentMessage) appointmentMessage.textContent = "";

            document.querySelectorAll(".input-success").forEach((el) => el.classList.remove("input-success"));
            document.querySelectorAll(".error-message").forEach((el) => (el.textContent = ""));
        });
    }

    /* ==========================================================
       SMART DEPARTMENT / DOCTOR BOOKING BUTTONS
       ("Book ENT Appointment", "Book Consultation" on a doctor card, etc.)
    ========================================================== */

    document.querySelectorAll(".book-department").forEach((button) => {

        button.addEventListener("click", function () {

            if (!departmentSelect) return;

            departmentSelect.value = this.dataset.department;
            departmentSelect.dispatchEvent(new Event("change"));

            setTimeout(() => document.getElementById("patientName")?.focus(), 300);
        });
    });

    document.querySelectorAll(".book-doctor").forEach((button) => {

        button.addEventListener("click", function () {

            if (!departmentSelect) return;

            departmentSelect.value = this.dataset.department;
            departmentSelect.dispatchEvent(new Event("change"));

            setTimeout(() => {
                if (doctorSelect) doctorSelect.value = this.dataset.doctor;
                document.getElementById("patientName")?.focus();
            }, 100);
        });
    });

});
