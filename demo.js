document.addEventListener('DOMContentLoaded', function() {
    console.log('BPA App JS Loaded for Demo');

    // DOM Elements
    const uploadInput = document.getElementById('image-upload');
    const previewImage = document.getElementById('preview-image');
    const imagePlaceholder = document.getElementById('image-placeholder');
    const uploadContainer = uploadInput.parentElement; // Dashed border div
    const predictButton = document.getElementById('predict-button');
    const uploadSection = document.getElementById('upload-section');
    const resultSection = document.getElementById('result-section');
    const confirmButton = document.getElementById('confirm-button');
    const editButton = document.getElementById('edit-button');
    const messageBox = document.getElementById('message-box');

    // Expanded mock breed data for Indian cattle/buffaloes (for demo variety)
    const mockBreeds = [
        'Sahiwal (Cow)', 'Gir (Cow)', 'Tharparkar (Cow)', 'Kankrej (Cow)', 'Rathi (Cow)',
        'Murrah (Buffalo)', 'Jaffarabadi (Buffalo)', 'Surti (Buffalo)', 'Mehsani (Buffalo)', 'Nagpuri (Buffalo)'
    ];
    const mockSuggestions = [
        'High milk yield breed, ideal for dairy farming.',
        'Known for heat tolerance in tropical climates.',
        'Consult local veterinary for health check.',
        'Possible crossbreed—verify with expert.',
        'Excellent for meat production in arid regions.',
        'Rich in fat content for butter/ghee making.',
        'Adaptable to swampy areas; check for diseases.'
    ];

    // Auto-reset delay after confirming (in milliseconds; 5 seconds = 5000)
    const resetDelay = 3000;

    // Helper: Show messages (error, success, info)
    function showMessage(text, type = 'info') {
        messageBox.textContent = text;
        const baseClass = 'mt-4 text-center text-sm font-medium';
        if (type === 'error') {
            messageBox.className = `${baseClass} text-red-600`;
        } else if (type === 'success') {
            messageBox.className = `${baseClass} text-green-600`;
        } else {
            messageBox.className = `${baseClass} text-blue-600`;
        }
        messageBox.classList.remove('hidden');
        // Auto-hide after 3 seconds
        setTimeout(() => messageBox.classList.add('hidden'), 3000);
    }

    // Helper: Reset to upload screen (used for auto-reset and edit button)
    function resetToUpload() {
        resultSection.classList.add('hidden');
        uploadSection.classList.remove('hidden');
        previewImage.classList.add('hidden');
        imagePlaceholder.classList.remove('hidden', 'opacity-0');
        previewImage.src = '';
        uploadInput.value = '';
        predictButton.textContent = 'Identify Breed';
        predictButton.disabled = false;
        messageBox.classList.add('hidden');
        showMessage('Ready for next image upload!', 'info');
    }

    // Image Upload and Preview
    uploadInput.addEventListener('change', function(event) {
        const file = event.target.files[0];
        if (file && file.type.startsWith('image/')) {
            // Optional: Check file size (e.g., <5MB for demo)
            if (file.size > 5 * 1024 * 1024) {
                showMessage('Image too large. Please select a smaller file (<5MB).', 'error');
                uploadInput.value = '';
                return;
            }
            const reader = new FileReader();
            reader.onload = function(e) {
                previewImage.src = e.target.result;
                previewImage.classList.remove('hidden');
                imagePlaceholder.classList.add('hidden', 'opacity-0'); // Smooth fade
            };
            reader.readAsDataURL(file);
        } else {
            showMessage('Please select a valid image file.', 'error');
        }
    });

    // Drag-and-Drop Support (for demo polish)
    uploadContainer.addEventListener('dragover', function(e) {
        e.preventDefault();
        uploadContainer.classList.add('bg-blue-100', 'border-blue-400');
    });
    uploadContainer.addEventListener('dragleave', function(e) {
        e.preventDefault();
        uploadContainer.classList.remove('bg-blue-100', 'border-blue-400');
    });
    uploadContainer.addEventListener('drop', function(e) {
        e.preventDefault();
        uploadContainer.classList.remove('bg-blue-100', 'border-blue-400');
        const file = e.dataTransfer.files[0];
        if (file && file.type.startsWith('image/')) {
            uploadInput.files = e.dataTransfer.files;
            uploadInput.dispatchEvent(new Event('change', { bubbles: true }));
        } else {
            showMessage('Please drop a valid image file.', 'error');
        }
    });

    // Predict Button (Mock AI for Demo) - No auto-reset here now
    predictButton.addEventListener('click', function() {
        if (previewImage.classList.contains('hidden')) {
            showMessage('Please upload an animal image first.', 'error');
            return;
        }

        // Simulate analysis delay (2-3 seconds for presentation drama)
        predictButton.disabled = true;
        predictButton.textContent = 'Analyzing Image...';
        const analysisDelay = Math.random() * 1000 + 2000; // 2-3s random
        setTimeout(() => {
            // Mock prediction: Random breed and confidence
            const predictedIndex = Math.floor(Math.random() * mockBreeds.length);
            const predictedBreed = mockBreeds[predictedIndex];
            const confidence = (Math.random() * 35 + 60).toFixed(1) + '%'; // 60-95%

            // Populate results
            document.getElementById('predicted-breed').textContent = predictedBreed;
            document.getElementById('confidence').textContent = confidence;

            // Dynamic suggestions: Pick 3 random from list
            const suggestionsList = document.getElementById('suggestions-list');
            suggestionsList.innerHTML = ''; // Clear
            const shuffledSuggestions = [...mockSuggestions].sort(() => 0.5 - Math.random()).slice(0, 3);
            shuffledSuggestions.forEach(suggestion => {
                const li = document.createElement('li');
                li.className = 'text-sm text-gray-600 bg-white p-2 rounded border-l-4 border-blue-500';
                li.textContent = `• ${suggestion}`;
                suggestionsList.appendChild(li);
            });

            // Toggle sections to show results (stays until confirm/edit)
            uploadSection.classList.add('hidden');
            resultSection.classList.remove('hidden');
            messageBox.classList.add('hidden'); // Clear any prior messages

            predictButton.disabled = false;
            predictButton.textContent = 'Re-Analyze';
            // REMOVED: No auto-reset here; wait for confirm
        }, analysisDelay);
    });

    // Confirm Button - NOW: Starts the auto-reset timer after confirm
    confirmButton.addEventListener('click', function() {
        const breed = document.getElementById('predicted-breed').textContent;
        const confidence = document.getElementById('confidence').textContent;
        localStorage.setItem('demoConfirmedBreed', JSON.stringify({ breed, confidence, timestamp: new Date().toISOString() })); // Persist for demo replay
        showMessage(`"${breed}" confirmed with ${confidence} confidence! Data saved for records.`, 'success');
        
        // NEW: Auto-reset starts after confirm (5s delay)
        setTimeout(() => {
            resetToUpload();
        }, resetDelay);
    });

    // Edit Button (Reset for Re-Demo) - Immediate reset, no timer
    editButton.addEventListener('click', function() {
        resetToUpload();
    });

    // Optional: Load saved demo data on page load (for presentation continuity)
    const saved = localStorage.getItem('demoConfirmedBreed');
    if (saved) {
        const data = JSON.parse(saved);
        console.log('Previous Demo Save:', data); // Log for your reference
    }
});