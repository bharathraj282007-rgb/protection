/**
 * Waste Collection Request Portal - Main JavaScript Controller
 * Clean, modular Vanilla JavaScript for SPA routing, LocalStorage persistence,
 * validation, tracking stepper, and Admin management.
 */

document.addEventListener('DOMContentLoaded', () => {
    // -------------------------------------------------------------------------
    // 1. Initial State & Sample Data Generator
    // -------------------------------------------------------------------------
    const STORAGE_KEY = 'ecoclean_complaints_db';

    // Preset Sample Data to Seed LocalStorage on First Load
    const SAMPLE_COMPLAINTS = [
        {
            id: 'WC1001',
            citizenName: 'Jane Smith',
            mobile: '9876543210',
            email: 'jane.smith@example.com',
            location: '42 Green Park Avenue, Sector 15',
            wasteType: 'Plastic',
            description: 'Accumulation of plastic bottles and packaging material near community park entrance.',
            image: 'https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&w=600&q=80',
            date: '2026-07-20',
            status: 'Submitted',
            timeline: {
                submitted: '2026-07-20 09:30 AM',
                assigned: null,
                inProgress: null,
                resolved: null
            }
        },
        {
            id: 'WC1002',
            citizenName: 'Robert Johnson',
            mobile: '9123456789',
            email: 'robert.j@example.com',
            location: 'Market Complex Gate #3, Central City',
            wasteType: 'Organic',
            description: 'Vegetable waste dump accumulating foul smell near market area.',
            image: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=600&q=80',
            date: '2026-07-19',
            status: 'In Progress',
            timeline: {
                submitted: '2026-07-19 08:15 AM',
                assigned: '2026-07-19 11:00 AM',
                inProgress: '2026-07-20 07:45 AM',
                resolved: null
            }
        },
        {
            id: 'WC1003',
            citizenName: 'Aarav Sharma',
            mobile: '9988776655',
            email: 'aarav.sharma@example.com',
            location: 'Plot 104, Industrial Estate Road',
            wasteType: 'Construction',
            description: 'Broken concrete bricks and renovation rubble left blocking the side pathway.',
            image: 'https://images.unsplash.com/photo-1503596476-1c12a8ba09a9?auto=format&fit=crop&w=600&q=80',
            date: '2026-07-18',
            status: 'Resolved',
            timeline: {
                submitted: '2026-07-18 10:00 AM',
                assigned: '2026-07-18 01:30 PM',
                inProgress: '2026-07-19 09:00 AM',
                resolved: '2026-07-19 04:30 PM'
            }
        },
        {
            id: 'WC1004',
            citizenName: 'Priya Verma',
            mobile: '9765432109',
            email: 'priya.v@example.com',
            location: 'Near Metro Station Exit 2',
            wasteType: 'Other',
            description: 'Discarded wooden furniture and electronic waste pile.',
            image: 'https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&w=600&q=80',
            date: '2026-07-21',
            status: 'Assigned',
            timeline: {
                submitted: '2026-07-21 02:20 PM',
                assigned: '2026-07-21 04:00 PM',
                inProgress: null,
                resolved: null
            }
        }
    ];

    // LocalStorage Helper Functions
    function getComplaints() {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (!stored) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(SAMPLE_COMPLAINTS));
            return SAMPLE_COMPLAINTS;
        }
        try {
            return JSON.parse(stored);
        } catch (e) {
            console.error('Failed to parse complaints stored in LocalStorage:', e);
            return SAMPLE_COMPLAINTS;
        }
    }

    function saveComplaints(complaints) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(complaints));
        updateDashboardMetrics();
    }

    function generateNextComplaintId() {
        const complaints = getComplaints();
        let maxNum = 1000;
        complaints.forEach(item => {
            if (item.id && item.id.startsWith('WC')) {
                const num = parseInt(item.id.replace('WC', ''), 10);
                if (!isNaN(num) && num > maxNum) {
                    maxNum = num;
                }
            }
        });
        return `WC${maxNum + 1}`;
    }

    // -------------------------------------------------------------------------
    // 2. SPA Navigation & Section Router
    // -------------------------------------------------------------------------
    const navLinks = document.querySelectorAll('.nav-link, .nav-logo, .hero-buttons a, .footer-links a');
    const sections = document.querySelectorAll('.page-section');
    const hamburgerBtn = document.getElementById('hamburgerBtn');
    const navMenu = document.getElementById('navMenu');

    function navigateToSection(targetId) {
        const cleanId = targetId.replace('#', '') || 'home';
        
        sections.forEach(sec => {
            if (sec.id === cleanId) {
                sec.classList.remove('hidden-section');
                sec.classList.add('active-section');
            } else {
                sec.classList.remove('active-section');
                sec.classList.add('hidden-section');
            }
        });

        // Update Nav Menu active link
        document.querySelectorAll('.nav-link').forEach(link => {
            const linkHref = link.getAttribute('href').replace('#', '');
            if (linkHref === cleanId) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });

        // Close mobile drawer if open
        if (navMenu.classList.contains('mobile-open')) {
            navMenu.classList.remove('mobile-open');
        }

        // Scroll to top smooth
        window.scrollTo({ top: 0, behavior: 'smooth' });

        // Trigger section-specific re-renders
        if (cleanId === 'admin') {
            renderAdminTable();
            updateDashboardMetrics();
        } else if (cleanId === 'track') {
            renderQuickSamplePills();
        } else if (cleanId === 'home') {
            updateDashboardMetrics();
        }
    }

    // Event listeners for Navigation
    document.addEventListener('click', (e) => {
        const anchor = e.target.closest('a[href^="#"]');
        if (anchor) {
            e.preventDefault();
            const targetId = anchor.getAttribute('href');
            navigateToSection(targetId);
            window.location.hash = targetId;
        }
    });

    // Handle hash on initial load
    if (window.location.hash) {
        navigateToSection(window.location.hash);
    } else {
        navigateToSection('#home');
    }

    // Mobile Hamburger Toggle
    hamburgerBtn.addEventListener('click', () => {
        navMenu.classList.toggle('mobile-open');
    });

    // -------------------------------------------------------------------------
    // 3. Report Waste Form & Validation Logic
    // -------------------------------------------------------------------------
    const reportForm = document.getElementById('reportWasteForm');
    const reportDateInput = document.getElementById('reportDate');
    const detectLocationBtn = document.getElementById('detectLocationBtn');
    const dropZone = document.getElementById('dropZone');
    const imageUploadInput = document.getElementById('imageUpload');
    const uploadPlaceholder = document.getElementById('uploadPlaceholder');
    const previewWrapper = document.getElementById('previewWrapper');
    const imagePreview = document.getElementById('imagePreview');
    const removeImgBtn = document.getElementById('removeImgBtn');
    const presetButtons = document.querySelectorAll('.btn-preset');

    // Default Date to Today
    if (reportDateInput) {
        const today = new Date().toISOString().split('T')[0];
        reportDateInput.value = today;
    }

    // Preset Image URLs
    const PRESET_IMAGES = {
        plastic: 'https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&w=600&q=80',
        organic: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=600&q=80',
        construction: 'https://images.unsplash.com/photo-1503596476-1c12a8ba09a9?auto=format&fit=crop&w=600&q=80'
    };

    let uploadedBase64Image = '';

    // Handle Image Upload & Drag-Drop
    function handleFile(file) {
        if (!file) return;
        if (!file.type.startsWith('image/')) {
            showToast('Please select a valid image file (PNG, JPG, WEBP).', 'error');
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            showToast('Image size exceeds 5MB limit.', 'error');
            return;
        }

        const reader = new FileReader();
        reader.onload = function(e) {
            uploadedBase64Image = e.target.result;
            imagePreview.src = uploadedBase64Image;
            uploadPlaceholder.classList.add('hidden');
            previewWrapper.classList.remove('hidden');
        };
        reader.readAsDataURL(file);
    }

    imageUploadInput.addEventListener('change', (e) => {
        handleFile(e.target.files[0]);
    });

    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('drag-over');
    });

    dropZone.addEventListener('dragleave', () => {
        dropZone.classList.remove('drag-over');
    });

    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('drag-over');
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFile(e.dataTransfer.files[0]);
        }
    });

    removeImgBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        uploadedBase64Image = '';
        imagePreview.src = '';
        imageUploadInput.value = '';
        previewWrapper.classList.add('hidden');
        uploadPlaceholder.classList.remove('hidden');
    });

    // Handle Preset Image Selection
    presetButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const key = btn.dataset.preset;
            if (PRESET_IMAGES[key]) {
                uploadedBase64Image = PRESET_IMAGES[key];
                imagePreview.src = uploadedBase64Image;
                uploadPlaceholder.classList.add('hidden');
                previewWrapper.classList.remove('hidden');
                showToast(`Loaded ${key} sample photo!`, 'info');
            }
        });
    });

    // Auto GPS Simulation
    detectLocationBtn.addEventListener('click', () => {
        const sampleLocations = [
            'Sector 42, Near Municipal Park Fountain',
            'Main Commercial Street, Opp. Metro Gate 1',
            'Residential Block B, Lane 4, Green Valley',
            'Industrial Estate, 5th Cross Road'
        ];
        const randomLoc = sampleLocations[Math.floor(Math.random() * sampleLocations.length)];
        document.getElementById('wasteLocation').value = randomLoc;
        document.getElementById('wasteLocation').classList.remove('invalid');
        showToast('GPS Location Auto-Detected!', 'info');
    });

    // Real-Time Form Validation
    function validateForm() {
        let isValid = true;

        const nameInput = document.getElementById('citizenName');
        const mobileInput = document.getElementById('mobileNumber');
        const emailInput = document.getElementById('email');
        const locationInput = document.getElementById('wasteLocation');
        const typeInput = document.getElementById('wasteType');
        const descInput = document.getElementById('description');
        const dateInput = document.getElementById('reportDate');

        // Name Validation
        if (!nameInput.value.trim()) {
            nameInput.classList.add('invalid');
            isValid = false;
        } else {
            nameInput.classList.remove('invalid');
        }

        // Mobile Validation (10 digits)
        const mobileRegex = /^[0-9]{10}$/;
        if (!mobileRegex.test(mobileInput.value.trim())) {
            mobileInput.classList.add('invalid');
            isValid = false;
        } else {
            mobileInput.classList.remove('invalid');
        }

        // Email Validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(emailInput.value.trim())) {
            emailInput.classList.add('invalid');
            isValid = false;
        } else {
            emailInput.classList.remove('invalid');
        }

        // Location Validation
        if (!locationInput.value.trim()) {
            locationInput.classList.add('invalid');
            isValid = false;
        } else {
            locationInput.classList.remove('invalid');
        }

        // Waste Type Validation
        if (!typeInput.value) {
            typeInput.classList.add('invalid');
            isValid = false;
        } else {
            typeInput.classList.remove('invalid');
        }

        // Description Validation
        if (!descInput.value.trim()) {
            descInput.classList.add('invalid');
            isValid = false;
        } else {
            descInput.classList.remove('invalid');
        }

        // Date Validation
        if (!dateInput.value) {
            dateInput.classList.add('invalid');
            isValid = false;
        } else {
            dateInput.classList.remove('invalid');
        }

        return isValid;
    }

    // Form Submission Handling
    reportForm.addEventListener('submit', (e) => {
        e.preventDefault();

        if (!validateForm()) {
            showToast('Please fix all highlighted errors in the form.', 'error');
            return;
        }

        const newId = generateNextComplaintId();
        const nowFormatted = new Date().toLocaleString('en-US', {
            year: 'numeric', month: '2-digit', day: '2-digit',
            hour: '2-digit', minute: '2-digit', hour12: true
        });

        const newComplaint = {
            id: newId,
            citizenName: document.getElementById('citizenName').value.trim(),
            mobile: document.getElementById('mobileNumber').value.trim(),
            email: document.getElementById('email').value.trim(),
            location: document.getElementById('wasteLocation').value.trim(),
            wasteType: document.getElementById('wasteType').value,
            description: document.getElementById('description').value.trim(),
            image: uploadedBase64Image || PRESET_IMAGES.plastic, // fallback
            date: document.getElementById('reportDate').value,
            status: 'Submitted',
            timeline: {
                submitted: nowFormatted,
                assigned: null,
                inProgress: null,
                resolved: null
            }
        };

        const complaints = getComplaints();
        complaints.unshift(newComplaint); // Add at top
        saveComplaints(complaints);

        // Reset Form
        reportForm.reset();
        uploadedBase64Image = '';
        if (previewWrapper) previewWrapper.classList.add('hidden');
        if (uploadPlaceholder) uploadPlaceholder.classList.remove('hidden');
        if (reportDateInput) reportDateInput.value = new Date().toISOString().split('T')[0];

        // Show Success Popup Modal
        openSuccessModal(newId);
    });

    // -------------------------------------------------------------------------
    // 4. Success Modal Logic
    // -------------------------------------------------------------------------
    const successModal = document.getElementById('successModal');
    const modalComplaintId = document.getElementById('modalComplaintId');
    const copyIdBtn = document.getElementById('copyIdBtn');
    const modalCloseBtn = document.getElementById('modalCloseBtn');
    const modalTrackBtn = document.getElementById('modalTrackBtn');

    function openSuccessModal(id) {
        modalComplaintId.textContent = id;
        successModal.classList.remove('hidden');
    }

    function closeSuccessModal() {
        successModal.classList.add('hidden');
    }

    copyIdBtn.addEventListener('click', () => {
        const idText = modalComplaintId.textContent;
        navigator.clipboard.writeText(idText).then(() => {
            showToast(`Complaint ID ${idText} copied to clipboard!`, 'info');
        });
    });

    modalCloseBtn.addEventListener('click', closeSuccessModal);

    modalTrackBtn.addEventListener('click', () => {
        const idToTrack = modalComplaintId.textContent;
        closeSuccessModal();
        navigateToSection('#track');
        document.getElementById('trackInput').value = idToTrack;
        searchComplaint(idToTrack);
    });

    // -------------------------------------------------------------------------
    // 5. Complaint Tracking Engine & Stepper
    // -------------------------------------------------------------------------
    const trackSearchForm = document.getElementById('trackSearchForm');
    const trackInput = document.getElementById('trackInput');
    const trackingResult = document.getElementById('trackingResult');
    const trackingNotFound = document.getElementById('trackingNotFound');
    const samplePillsContainer = document.getElementById('samplePillsContainer');
    const resSimulateBtn = document.getElementById('resSimulateBtn');

    let currentTrackedId = null;

    function renderQuickSamplePills() {
        const complaints = getComplaints();
        samplePillsContainer.innerHTML = '';
        complaints.slice(0, 4).forEach(item => {
            const btn = document.createElement('button');
            btn.className = 'pill-btn';
            btn.type = 'button';
            btn.textContent = item.id;
            btn.addEventListener('click', () => {
                trackInput.value = item.id;
                searchComplaint(item.id);
            });
            samplePillsContainer.appendChild(btn);
        });
    }

    function searchComplaint(id) {
        if (!id) return;
        const cleanId = id.trim().toUpperCase();
        const complaints = getComplaints();
        const complaint = complaints.find(c => c.id.toUpperCase() === cleanId);

        if (!complaint) {
            trackingResult.classList.add('hidden');
            trackingNotFound.classList.remove('hidden');
            currentTrackedId = null;
            return;
        }

        trackingNotFound.classList.add('hidden');
        trackingResult.classList.remove('hidden');
        currentTrackedId = complaint.id;

        // Populate Fields
        document.getElementById('resComplaintId').textContent = complaint.id;
        document.getElementById('resName').textContent = complaint.citizenName;
        document.getElementById('resLocation').textContent = complaint.location;
        document.getElementById('resCategory').textContent = complaint.wasteType;
        document.getElementById('resDate').textContent = complaint.date;
        document.getElementById('resContact').textContent = `${complaint.mobile} | ${complaint.email}`;
        document.getElementById('resDescription').textContent = complaint.description;

        // Photo
        const photoEl = document.getElementById('resPhoto');
        const imgContainer = document.getElementById('resImageContainer');
        if (complaint.image) {
            photoEl.src = complaint.image;
            imgContainer.classList.remove('hidden');
        } else {
            imgContainer.classList.add('hidden');
        }

        // Status Badge
        const badge = document.getElementById('resStatusBadge');
        badge.textContent = complaint.status;
        badge.className = 'status-badge ' + complaint.status.toLowerCase().replace(' ', '-');

        // Render Stepper Timeline Progress
        updateStepperTimeline(complaint);
    }

    function updateStepperTimeline(c) {
        const stepSubmitted = document.getElementById('step-submitted');
        const stepAssigned = document.getElementById('step-assigned');
        const stepProgress = document.getElementById('step-in-progress');
        const stepResolved = document.getElementById('step-resolved');
        const stepperLine = document.getElementById('stepperLine');

        const dateSub = document.getElementById('dateSubmittedStep');
        const dateAss = document.getElementById('dateAssignedStep');
        const dateProg = document.getElementById('dateProgressStep');
        const dateRes = document.getElementById('dateResolvedStep');

        // Reset classes
        [stepSubmitted, stepAssigned, stepProgress, stepResolved].forEach(el => {
            el.classList.remove('active', 'completed');
        });

        dateSub.textContent = c.timeline?.submitted || c.date;
        dateAss.textContent = c.timeline?.assigned || 'Pending';
        dateProg.textContent = c.timeline?.inProgress || 'Pending';
        dateRes.textContent = c.timeline?.resolved || 'Pending';

        const statusMap = { 'Submitted': 1, 'Assigned': 2, 'In Progress': 3, 'Resolved': 4 };
        const level = statusMap[c.status] || 1;

        if (level >= 1) stepSubmitted.classList.add(level === 1 ? 'active' : 'completed');
        if (level >= 2) stepAssigned.classList.add(level === 2 ? 'active' : 'completed');
        if (level >= 3) stepProgress.classList.add(level === 3 ? 'active' : 'completed');
        if (level >= 4) stepResolved.classList.add(level === 4 ? 'active' : 'completed');

        // Stepper width %
        const percentageMap = { 1: 0, 2: 33, 3: 66, 4: 100 };
        stepperLine.style.width = `${percentageMap[level]}%`;
    }

    trackSearchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        searchComplaint(trackInput.value);
    });

    // Simulate Status Advance Button (Demo Purpose)
    resSimulateBtn.addEventListener('click', () => {
        if (!currentTrackedId) return;
        const complaints = getComplaints();
        const index = complaints.findIndex(c => c.id === currentTrackedId);
        if (index === -1) return;

        const nextMap = {
            'Submitted': 'Assigned',
            'Assigned': 'In Progress',
            'In Progress': 'Resolved',
            'Resolved': 'Submitted'
        };

        const nowFormatted = new Date().toLocaleString('en-US', {
            month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
        });

        const newStatus = nextMap[complaints[index].status];
        complaints[index].status = newStatus;

        if (!complaints[index].timeline) complaints[index].timeline = {};
        if (newStatus === 'Assigned') complaints[index].timeline.assigned = nowFormatted;
        if (newStatus === 'In Progress') complaints[index].timeline.inProgress = nowFormatted;
        if (newStatus === 'Resolved') complaints[index].timeline.resolved = nowFormatted;

        saveComplaints(complaints);
        searchComplaint(currentTrackedId);
        showToast(`Status updated to "${newStatus}"!`, 'info');
    });

    // -------------------------------------------------------------------------
    // 6. Admin Dashboard Engine
    // -------------------------------------------------------------------------
    const adminSearchInput = document.getElementById('adminSearchInput');
    const adminStatusFilter = document.getElementById('adminStatusFilter');
    const tableBody = document.getElementById('tableBody');
    const tableRecordCount = document.getElementById('tableRecordCount');
    const seedDataBtn = document.getElementById('seedDataBtn');
    const adminRefreshBtn = document.getElementById('adminRefreshBtn');

    // Admin Update Modal Elements
    const adminUpdateModal = document.getElementById('adminUpdateModal');
    const updateModalId = document.getElementById('updateModalId');
    const updateStatusSelect = document.getElementById('updateStatusSelect');
    const adminModalCancelBtn = document.getElementById('adminModalCancelBtn');
    const adminModalSaveBtn = document.getElementById('adminModalSaveBtn');
    let activeEditingId = null;

    // Admin View Detail Modal Elements
    const adminViewModal = document.getElementById('adminViewModal');
    const viewModalId = document.getElementById('viewModalId');
    const viewModalBody = document.getElementById('viewModalBody');
    const viewModalCloseBtn = document.getElementById('viewModalCloseBtn');
    const viewModalCloseX = document.getElementById('viewModalCloseX');

    function updateDashboardMetrics() {
        const complaints = getComplaints();
        const total = complaints.length;
        const pending = complaints.filter(c => c.status === 'Submitted').length;
        const progress = complaints.filter(c => c.status === 'In Progress' || c.status === 'Assigned').length;
        const resolved = complaints.filter(c => c.status === 'Resolved').length;

        // Hero Stats
        const statTotal = document.getElementById('statTotalComplaints');
        const statResolved = document.getElementById('statResolvedCount');
        const statPending = document.getElementById('statPendingCount');
        if (statTotal) statTotal.textContent = total;
        if (statResolved) statResolved.textContent = resolved;
        if (statPending) statPending.textContent = pending;

        // Admin KPI Cards
        const admTotal = document.getElementById('admTotal');
        const admPending = document.getElementById('admPending');
        const admProgress = document.getElementById('admProgress');
        const admResolved = document.getElementById('admResolved');
        if (admTotal) admTotal.textContent = total;
        if (admPending) admPending.textContent = pending;
        if (admProgress) admProgress.textContent = progress;
        if (admResolved) admResolved.textContent = resolved;
    }

    function renderAdminTable() {
        const complaints = getComplaints();
        const searchQuery = adminSearchInput ? adminSearchInput.value.trim().toLowerCase() : '';
        const filterStatus = adminStatusFilter ? adminStatusFilter.value : 'All';

        const filtered = complaints.filter(c => {
            const matchesSearch = c.id.toLowerCase().includes(searchQuery) ||
                                  c.citizenName.toLowerCase().includes(searchQuery) ||
                                  c.location.toLowerCase().includes(searchQuery) ||
                                  c.wasteType.toLowerCase().includes(searchQuery);

            const matchesStatus = (filterStatus === 'All') || (c.status === filterStatus);
            return matchesSearch && matchesStatus;
        });

        tableBody.innerHTML = '';

        if (filtered.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="7" class="text-center" style="padding: 2.5rem; color: var(--gray);">
                        <i class="fa-solid fa-folder-open" style="font-size: 2rem; display: block; margin-bottom: 0.5rem;"></i>
                        No complaints match the specified filter or search query.
                    </td>
                </tr>
            `;
            tableRecordCount.textContent = 'Showing 0 records';
            return;
        }

        filtered.forEach(c => {
            const tr = document.createElement('tr');

            const statusClass = c.status.toLowerCase().replace(' ', '-');

            tr.innerHTML = `
                <td><strong>${c.id}</strong></td>
                <td>${c.citizenName}</td>
                <td><span class="pill-btn">${c.wasteType}</span></td>
                <td style="max-width: 220px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${c.location}">${c.location}</td>
                <td>${c.date}</td>
                <td><span class="status-badge ${statusClass}">${c.status}</span></td>
                <td>
                    <div class="table-actions-cell">
                        <button class="btn btn-secondary btn-sm action-view" data-id="${c.id}" title="View Details">
                            <i class="fa-solid fa-eye"></i> View
                        </button>
                        <button class="btn btn-emerald btn-sm action-update" data-id="${c.id}" title="Update Status">
                            <i class="fa-solid fa-pen-to-square"></i> Status
                        </button>
                        <button class="btn btn-danger-sm action-delete" data-id="${c.id}" title="Delete Record">
                            <i class="fa-solid fa-trash-can"></i>
                        </button>
                    </div>
                </td>
            `;

            tableBody.appendChild(tr);
        });

        tableRecordCount.textContent = `Showing ${filtered.length} of ${complaints.length} records`;

        // Attach action handlers
        document.querySelectorAll('.action-update').forEach(btn => {
            btn.addEventListener('click', () => openAdminUpdateModal(btn.dataset.id));
        });

        document.querySelectorAll('.action-view').forEach(btn => {
            btn.addEventListener('click', () => openAdminViewModal(btn.dataset.id));
        });

        document.querySelectorAll('.action-delete').forEach(btn => {
            btn.addEventListener('click', () => deleteComplaint(btn.dataset.id));
        });
    }

    if (adminSearchInput) adminSearchInput.addEventListener('input', renderAdminTable);
    if (adminStatusFilter) adminStatusFilter.addEventListener('change', renderAdminTable);
    if (adminRefreshBtn) {
        adminRefreshBtn.addEventListener('click', () => {
            renderAdminTable();
            updateDashboardMetrics();
            showToast('Admin data refreshed!', 'info');
        });
    }

    // Reset Sample Data Button
    if (seedDataBtn) {
        seedDataBtn.addEventListener('click', () => {
            if (confirm('Are you sure you want to reset all complaints to original sample data?')) {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(SAMPLE_COMPLAINTS));
                renderAdminTable();
                updateDashboardMetrics();
                showToast('Sample data reset successfully!', 'info');
            }
        });
    }

    // Status Update Modal Logic
    function openAdminUpdateModal(id) {
        const complaints = getComplaints();
        const complaint = complaints.find(c => c.id === id);
        if (!complaint) return;

        activeEditingId = id;
        updateModalId.textContent = id;
        updateStatusSelect.value = complaint.status;
        adminUpdateModal.classList.remove('hidden');
    }

    function closeAdminUpdateModal() {
        adminUpdateModal.classList.add('hidden');
        activeEditingId = null;
    }

    adminModalCancelBtn.addEventListener('click', closeAdminUpdateModal);

    adminModalSaveBtn.addEventListener('click', () => {
        if (!activeEditingId) return;
        const complaints = getComplaints();
        const index = complaints.findIndex(c => c.id === activeEditingId);
        if (index === -1) return;

        const newStatus = updateStatusSelect.value;
        const nowFormatted = new Date().toLocaleString('en-US', {
            month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
        });

        complaints[index].status = newStatus;
        if (!complaints[index].timeline) complaints[index].timeline = {};

        if (newStatus === 'Assigned') complaints[index].timeline.assigned = nowFormatted;
        if (newStatus === 'In Progress') complaints[index].timeline.inProgress = nowFormatted;
        if (newStatus === 'Resolved') complaints[index].timeline.resolved = nowFormatted;

        saveComplaints(complaints);
        closeAdminUpdateModal();
        renderAdminTable();
        showToast(`Complaint #${activeEditingId} status updated to "${newStatus}"!`, 'info');
    });

    // View Detail Modal Logic
    function openAdminViewModal(id) {
        const complaints = getComplaints();
        const c = complaints.find(item => item.id === id);
        if (!c) return;

        viewModalId.textContent = c.id;
        viewModalBody.innerHTML = `
            <div class="details-grid" style="background-color: transparent; padding: 0; border: none;">
                <div class="details-column">
                    <div class="detail-item">
                        <span class="detail-label">Citizen Name</span>
                        <span class="detail-val">${c.citizenName}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Contact Details</span>
                        <span class="detail-val">${c.mobile} | ${c.email}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Waste Category</span>
                        <span class="detail-val">${c.wasteType}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Submitted Date</span>
                        <span class="detail-val">${c.date}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Current Status</span>
                        <span class="status-badge ${c.status.toLowerCase().replace(' ', '-')}">${c.status}</span>
                    </div>
                </div>
                <div class="details-column">
                    <div class="detail-item">
                        <span class="detail-label">Waste Location</span>
                        <span class="detail-val">${c.location}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Description</span>
                        <p class="detail-text">${c.description}</p>
                    </div>
                    ${c.image ? `
                    <div class="detail-item">
                        <span class="detail-label">Photo Attachment</span>
                        <div class="photo-thumbnail">
                            <img src="${c.image}" alt="Attachment">
                        </div>
                    </div>` : ''}
                </div>
            </div>
        `;
        adminViewModal.classList.remove('hidden');
    }

    function closeAdminViewModal() {
        adminViewModal.classList.add('hidden');
    }

    if (viewModalCloseBtn) viewModalCloseBtn.addEventListener('click', closeAdminViewModal);
    if (viewModalCloseX) viewModalCloseX.addEventListener('click', closeAdminViewModal);

    // Delete Complaint
    function deleteComplaint(id) {
        if (confirm(`Are you sure you want to delete complaint #${id}?`)) {
            let complaints = getComplaints();
            complaints = complaints.filter(c => c.id !== id);
            saveComplaints(complaints);
            renderAdminTable();
            showToast(`Complaint #${id} deleted!`, 'info');
        }
    }

    // -------------------------------------------------------------------------
    // 7. Contact Form Handling
    // -------------------------------------------------------------------------
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('cName').value;
            showToast(`Thank you, ${name}! Your message has been sent to the municipal desk.`, 'info');
            contactForm.reset();
        });
    }

    // -------------------------------------------------------------------------
    // 8. Toast Notification Function
    // -------------------------------------------------------------------------
    function showToast(message, type = 'info') {
        const container = document.getElementById('toastContainer');
        if (!container) return;

        const toast = document.createElement('div');
        toast.className = `toast ${type === 'error' ? 'toast-error' : type === 'info' ? 'toast-info' : ''}`;

        const iconClass = type === 'error' ? 'fa-triangle-exclamation' : 'fa-circle-check';

        toast.innerHTML = `
            <i class="fa-solid ${iconClass}"></i>
            <span>${message}</span>
        `;

        container.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(100px)';
            toast.style.transition = 'all 0.3s ease';
            setTimeout(() => toast.remove(), 300);
        }, 3500);
    }

    // Initial Load Render
    getComplaints();
    updateDashboardMetrics();
    renderAdminTable();
    renderQuickSamplePills();
});
