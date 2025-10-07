// Test script to populate sample notifications
const testNotifications = async () => {
  try {
    const userId = 'demo-user'; // You can change this to any user ID
    
    console.log('Creating sample notifications for user:', userId);
    
    const response = await fetch('http://localhost:3000/api/notifications/populate-sample', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        userId: userId,
        count: 10
      })
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    console.log('Success:', data);
    
    // Test fetching notifications
    console.log('\nFetching notifications...');
    const fetchResponse = await fetch(`http://localhost:3000/api/notifications?userId=${userId}&page=1&limit=10`);
    const notifications = await fetchResponse.json();
    console.log('Fetched notifications:', notifications);
    
  } catch (error) {
    console.error('Error:', error);
  }
};

// Run the test
testNotifications();
