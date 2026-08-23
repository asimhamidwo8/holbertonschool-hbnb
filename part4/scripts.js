// ---------- Config ----------
const API_URL = 'http://127.0.0.1:5000/api/v1';

// ---------- Cookie helpers ----------
function setCookie(name, value, days = 1) {
    const expires = new Date(Date.now() + days * 864e5).toUTCString();
    document.cookie = `${name}=${value}; expires=${expires}; path=/`;
}

function getCookie(name) {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop().split(';').shift();
    return null;
}

// ---------- URL helper ----------
function getPlaceIdFromURL() {
    const params = new URLSearchParams(window.location.search);
    return params.get('id');
}

// ==================== TASK 1: LOGIN ====================
function setupLoginForm() {
    const loginForm = document.getElementById('login-form');
    if (!loginForm) return;

    loginForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        try {
            const response = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            if (response.ok) {
                const data = await response.json();
                setCookie('token', data.access_token);
                window.location.href = 'index.html';
            } else {
                alert('Login failed: ' + response.statusText);
            }
        } catch (error) {
            alert('Could not connect to the server. Please try again later.');
            console.error('Login error:', error);
        }
    });
}

// ==================== TASK 2: INDEX ====================
let allPlaces = [];

function checkAuthenticationIndex() {
    const token = getCookie('token');
    const loginLink = document.getElementById('login-link');

    if (!token) {
        if (loginLink) loginLink.style.display = 'block';
    } else {
        if (loginLink) loginLink.style.display = 'none';
    }
    fetchPlaces(token);
}

async function fetchPlaces(token) {
    try {
        const headers = {};
        if (token) headers['Authorization'] = `Bearer ${token}`;

        const response = await fetch(`${API_URL}/places/`, { headers });

        if (response.ok) {
            allPlaces = await response.json();
            displayPlaces(allPlaces);
        } else {
            console.error('Failed to fetch places:', response.statusText);
        }
    } catch (error) {
        console.error('Error fetching places:', error);
    }
}

function displayPlaces(places) {
    const placesList = document.getElementById('places-list');
    if (!placesList) return;

    placesList.innerHTML = '';

    places.forEach((place) => {
        const card = document.createElement('article');
        card.className = 'place-card';
        card.innerHTML = `
            <h2>${place.title}</h2>
            <p>Price per night: $${place.price}</p>
            <a href="place.html?id=${place.id}" class="details-button">View Details</a>
        `;
        placesList.appendChild(card);
    });
}

function setupPriceFilter() {
    const priceFilter = document.getElementById('price-filter');
    if (!priceFilter) return;

    priceFilter.addEventListener('change', (event) => {
        const maxPrice = event.target.value;

        document.querySelectorAll('.place-card').forEach((card, index) => {
            const place = allPlaces[index];
            if (!place) return;

            if (maxPrice === 'all' || place.price <= parseFloat(maxPrice)) {
                card.style.display = 'block';
            } else {
                card.style.display = 'none';
            }
        });
    });
}

// ==================== TASK 3: PLACE DETAILS ====================
function checkAuthenticationPlace(placeId) {
    const token = getCookie('token');
    const addReviewSection = document.getElementById('add-review');

    if (!token) {
        if (addReviewSection) addReviewSection.style.display = 'none';
    } else {
        if (addReviewSection) addReviewSection.style.display = 'block';
    }
    fetchPlaceDetails(token, placeId);
}

async function fetchPlaceDetails(token, placeId) {
    try {
        const headers = {};
        if (token) headers['Authorization'] = `Bearer ${token}`;

        const response = await fetch(`${API_URL}/places/${placeId}`, { headers });

        if (response.ok) {
            const place = await response.json();
            displayPlaceDetails(place);
        } else {
            console.error('Failed to fetch place details:', response.statusText);
        }
    } catch (error) {
        console.error('Error fetching place details:', error);
    }
}

function displayPlaceDetails(place) {
    const placeDetails = document.getElementById('place-details');
    if (!placeDetails) return;

    const heading = document.querySelector('main h1');
    if (heading) heading.textContent = place.title;

    const amenitiesText = (place.amenities || []).map(a => a.name).join(', ') || 'None';

    placeDetails.innerHTML = `
        <div class="place-info">
            <p><strong>Host:</strong> ${place.owner ? place.owner.first_name + ' ' + place.owner.last_name : 'Unknown'}</p>
            <p><strong>Price per night:</strong> $${place.price}</p>
            <p><strong>Description:</strong> ${place.description || ''}</p>
            <p><strong>Amenities:</strong> ${amenitiesText}</p>
        </div>
    `;

    const reviewsSection = document.getElementById('reviews');
    if (reviewsSection && place.reviews) {
        const heading = reviewsSection.querySelector('h2');
        reviewsSection.innerHTML = '';
        if (heading) reviewsSection.appendChild(heading);
        else {
            const h2 = document.createElement('h2');
            h2.textContent = 'Reviews';
            reviewsSection.appendChild(h2);
        }

        place.reviews.forEach((review) => {
            const card = document.createElement('article');
            card.className = 'review-card';
            const stars = '★'.repeat(review.rating) + '☆'.repeat(5 - review.rating);
            card.innerHTML = `
                <p><strong>${review.user_name || 'Anonymous'}:</strong></p>
                <p>${review.text}</p>
                <p>Rating: ${stars}</p>
            `;
            reviewsSection.appendChild(card);
        });
    }
}

// ==================== TASK 4: ADD REVIEW ====================
function checkAuthenticationReview() {
    const token = getCookie('token');
    if (!token) {
        window.location.href = 'index.html';
        return null;
    }
    return token;
}

async function submitReview(token, placeId, reviewText, rating) {
    try {
        const response = await fetch(`${API_URL}/reviews/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                text: reviewText,
                rating: parseInt(rating, 10),
                place_id: placeId
            })
        });
        return response;
    } catch (error) {
        console.error('Error submitting review:', error);
        return null;
    }
}

function setupReviewForm() {
    const reviewForm = document.getElementById('review-form');
    if (!reviewForm) return;
    if (!document.getElementById('rating')) return; // this is the dedicated add_review.html form

    const token = checkAuthenticationReview();
    const placeId = getPlaceIdFromURL();

    reviewForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        const reviewText = document.getElementById('review').value;
        const rating = document.getElementById('rating').value;

        const response = await submitReview(token, placeId, reviewText, rating);

        if (response && response.ok) {
            alert('Review submitted successfully!');
            reviewForm.reset();
        } else {
            alert('Failed to submit review');
        }
    });
}

// ==================== INIT ====================
document.addEventListener('DOMContentLoaded', () => {
    setupLoginForm();

    if (document.getElementById('places-list')) {
        checkAuthenticationIndex();
        setupPriceFilter();
    }

    if (document.getElementById('place-details')) {
        const placeId = getPlaceIdFromURL();
        checkAuthenticationPlace(placeId);
    }

    setupReviewForm();
});
