// Import the main CSS file for styling
import './style.css';

// Wait for the DOM content to be fully loaded
document.addEventListener('DOMContentLoaded', () => {
  // Get DOM elements
  const keywordInput = document.getElementById('keyword-input');
  const scrapeButton = document.getElementById('scrape-button');
  const resultsDiv = document.getElementById('results');
  const loadingDiv = document.getElementById('loading');
  const errorDiv = document.getElementById('error-message');

  // Ensure loading and error messages are hidden on initial load
  loadingDiv.classList.add('hidden');
  errorDiv.classList.add('hidden');

  // Add a click event listener to the scrape button
  scrapeButton.addEventListener('click', async () => {
    const keyword = keywordInput.value.trim();
    if (!keyword) {
      alert('Please enter a keyword to search.');
      return;
    }

    // Reset the UI state for a new search
    resultsDiv.innerHTML = '';
    errorDiv.classList.add('hidden');
    loadingDiv.classList.remove('hidden');

    try {
      // Fetch data from the backend API with the user's keyword
      const response = await fetch(`http://localhost:3000/api/scrape?keyword=${encodeURIComponent(keyword)}`);

      // Handle HTTP errors (e.g., 500 server error)
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'An error occurred on the server.');
      }

      // Parse the JSON response
      const products = await response.json();
      loadingDiv.classList.add('hidden');

      // Display a message if no products are found
      if (products.length === 0) {
        resultsDiv.innerHTML = '<p>No products found for the given keyword.</p>';
        return;
      }

      // Loop through the products and create a card for each one
      products.forEach(product => {
        const productCard = document.createElement('div');
        productCard.className = 'product-card';

        const img = document.createElement('img');
        img.src = product.imageUrl;
        img.alt = product.title;
        img.loading = 'lazy'; // Use lazy loading for better performance

        const title = document.createElement('h3');
        title.textContent = product.title;

        const rating = document.createElement('p');
        rating.className = 'rating';
        rating.innerHTML = `⭐ ${product.rating} stars (${product.reviews} reviews)`;

        // Append elements to the product card
        productCard.appendChild(img);
        productCard.appendChild(title);
        productCard.appendChild(rating);

        // Append the new card to the results container
        resultsDiv.appendChild(productCard);
      });
    } catch (error) {
      // Handle and display any errors during the fetch or parsing process
      console.error('Error fetching data:', error);
      loadingDiv.classList.add('hidden');
      errorDiv.textContent = `Error: ${error.message}`;
      errorDiv.classList.remove('hidden');
    }
  });
});