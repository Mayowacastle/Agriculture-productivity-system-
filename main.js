// Global variables
let currentUser = null
const users = JSON.parse(localStorage.getItem("agriUsers")) || []
const userActivities = JSON.parse(localStorage.getItem("userActivities")) || {}
let isLocationEnabled = false
let currentPosition = null
let measurementPoints = []
let isMeasuring = false
let watchId = null

// Page navigation functions
function showLanding() {
  hideAllPages()
  document.getElementById("landingPage").classList.add("active")
}

function showLogin() {
  hideAllPages()
  document.getElementById("loginPage").classList.add("active")
}

function showSignup() {
  hideAllPages()
  document.getElementById("signupPage").classList.add("active")
}

function showDashboard() {
  hideAllPages()
  document.getElementById("dashboardPage").classList.add("active")
  updateDashboard()
}

function hideAllPages() {
  const pages = document.querySelectorAll(".page")
  pages.forEach((page) => page.classList.remove("active"))
}

// Authentication functions
function handleLogin(event) {
  event.preventDefault()

  const email = document.getElementById("loginEmail").value
  const password = document.getElementById("loginPassword").value

  // Find user
  const user = users.find((u) => u.email === email && u.password === password)

  if (user) {
    currentUser = user
    localStorage.setItem("currentUser", JSON.stringify(user))
    addActivity("Logged in to AgriYield Pro")
    showDashboard()
  } else {
    alert("Invalid email or password. Please try again.")
  }
}

function handleSignup(event) {
  event.preventDefault()

  const firstName = document.getElementById("firstName").value
  const lastName = document.getElementById("lastName").value
  const email = document.getElementById("signupEmail").value
  const farmLocation = document.getElementById("farmLocation").value
  const password = document.getElementById("signupPassword").value
  const confirmPassword = document.getElementById("confirmPassword").value

  // Validation
  if (password !== confirmPassword) {
    alert("Passwords do not match!")
    return
  }

  if (users.find((u) => u.email === email)) {
    alert("An account with this email already exists!")
    return
  }

  // Create new user
  const newUser = {
    id: Date.now(),
    firstName,
    lastName,
    email,
    farmLocation,
    password,
    joinDate: new Date().toISOString(),
    stats: {
      calculations: 0,
      measurements: 0,
      totalFarmSize: 0,
    },
  }

  users.push(newUser)
  localStorage.setItem("agriUsers", JSON.stringify(users))

  currentUser = newUser
  localStorage.setItem("currentUser", JSON.stringify(newUser))

  // Initialize user activities
  userActivities[newUser.id] = []
  localStorage.setItem("userActivities", JSON.stringify(userActivities))

  addActivity("Created AgriYield Pro account")
  alert("Account created successfully! Welcome to AgriYield Pro.")
  showDashboard()
}

function logout() {
  if (confirm("Are you sure you want to sign out?")) {
    currentUser = null
    localStorage.removeItem("currentUser")
    showLanding()
  }
}

// Dashboard functions
function updateDashboard() {
  if (!currentUser) return

  // Update user greeting
  document.getElementById("userGreeting").textContent = `Welcome back, ${currentUser.firstName}!`

  // Update stats
  document.getElementById("calculationsCount").textContent = currentUser.stats.calculations
  document.getElementById("measurementsCount").textContent = currentUser.stats.measurements
  document.getElementById("totalFarmSize").textContent = currentUser.stats.totalFarmSize.toFixed(2)

  // Update recent activities
  updateRecentActivities()
}

function updateRecentActivities() {
  const activitiesList = document.getElementById("recentActivitiesList")
  const activities = userActivities[currentUser.id] || []

  if (activities.length === 0) {
    activitiesList.innerHTML = '<p class="no-activities">No recent activities</p>'
    return
  }

  const recentActivities = activities.slice(-5).reverse()
  activitiesList.innerHTML = recentActivities
    .map(
      (activity) => `
        <div class="activity-item">
            <div class="activity-content">
                <p>${activity.description}</p>
                <small>${formatDate(activity.timestamp)}</small>
            </div>
        </div>
    `,
    )
    .join("")
}

function addActivity(description) {
  if (!currentUser) return

  if (!userActivities[currentUser.id]) {
    userActivities[currentUser.id] = []
  }

  userActivities[currentUser.id].push({
    id: Date.now(),
    description,
    timestamp: new Date().toISOString(),
  })

  localStorage.setItem("userActivities", JSON.stringify(userActivities))
}

// Navigation functions
function switchSection(sectionName) {
  // Hide all sections
  const sections = document.querySelectorAll(".section")
  sections.forEach((section) => section.classList.remove("active"))

  // Show selected section
  document.getElementById(sectionName + "Section").classList.add("active")

  // Update navigation
  const navItems = document.querySelectorAll(".nav-item")
  navItems.forEach((item) => item.classList.remove("active"))
  document.querySelector(`[data-section="${sectionName}"]`).classList.add("active")

  // Update section title
  const titles = {
    overview: "Dashboard Overview",
    fertilizer: "Fertilizer Calculator",
    gps: "GPS Land Measurement",
    info: "Agricultural Information",
    profile: "User Profile",
    history: "Activity History",
  }

  document.getElementById("sectionTitle").textContent = titles[sectionName]
}

// Utility functions
function formatDate(dateString) {
  const date = new Date(dateString)
  return date.toLocaleDateString() + " at " + date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
}

function updateUserStats(field, value) {
  if (!currentUser) return

  currentUser.stats[field] = value

  // Update in users array
  const userIndex = users.findIndex((u) => u.id === currentUser.id)
  if (userIndex !== -1) {
    users[userIndex] = currentUser
    localStorage.setItem("agriUsers", JSON.stringify(users))
  }

  // Update current user in localStorage
  localStorage.setItem("currentUser", JSON.stringify(currentUser))
}

// Fertilizer Calculator Data
const cropData = {
  maize: {
    npkRatio: "15-15-15",
    npkPerHectare: 200,
    organicPerHectare: 2000,
    microPerHectare: 5,
    npkPrice: 350, // per kg
    organicPrice: 50, // per kg
    microPrice: 800, // per kg
    schedule: [
      { time: "At planting", action: "Apply 50% of organic fertilizer and 30% of NPK" },
      { time: "3-4 weeks after planting", action: "Apply remaining organic fertilizer and 40% of NPK" },
      { time: "6-8 weeks after planting", action: "Apply remaining 30% of NPK and micronutrients" },
    ],
  },
  rice: {
    npkRatio: "20-10-10",
    npkPerHectare: 150,
    organicPerHectare: 1500,
    microPerHectare: 4,
    npkPrice: 350,
    organicPrice: 50,
    microPrice: 800,
    schedule: [
      { time: "Before transplanting", action: "Apply all organic fertilizer" },
      { time: "At transplanting", action: "Apply 40% of NPK" },
      { time: "4 weeks after transplanting", action: "Apply 40% of NPK" },
      { time: "8 weeks after transplanting", action: "Apply remaining 20% of NPK and micronutrients" },
    ],
  },
  yam: {
    npkRatio: "12-12-17",
    npkPerHectare: 180,
    organicPerHectare: 3000,
    microPerHectare: 6,
    npkPrice: 350,
    organicPrice: 50,
    microPrice: 800,
    schedule: [
      { time: "2 weeks before planting", action: "Apply all organic fertilizer" },
      { time: "At planting", action: "Apply 50% of NPK" },
      { time: "8 weeks after planting", action: "Apply remaining 50% of NPK and micronutrients" },
    ],
  },
  cassava: {
    npkRatio: "10-10-20",
    npkPerHectare: 120,
    organicPerHectare: 2500,
    microPerHectare: 3,
    npkPrice: 350,
    organicPrice: 50,
    microPrice: 800,
    schedule: [
      { time: "2 weeks before planting", action: "Apply all organic fertilizer" },
      { time: "At planting", action: "Apply 60% of NPK" },
      { time: "12 weeks after planting", action: "Apply remaining 40% of NPK and micronutrients" },
    ],
  },
  beans: {
    npkRatio: "10-20-20",
    npkPerHectare: 100,
    organicPerHectare: 1000,
    microPerHectare: 3,
    npkPrice: 350,
    organicPrice: 50,
    microPrice: 800,
    schedule: [
      { time: "At planting", action: "Apply all organic fertilizer and 70% of NPK" },
      { time: "4 weeks after planting", action: "Apply remaining 30% of NPK and micronutrients" },
    ],
  },
  millet: {
    npkRatio: "15-15-15",
    npkPerHectare: 80,
    organicPerHectare: 1200,
    microPerHectare: 2,
    npkPrice: 350,
    organicPrice: 50,
    microPrice: 800,
    schedule: [
      { time: "At planting", action: "Apply all organic fertilizer and 50% of NPK" },
      { time: "4 weeks after planting", action: "Apply remaining 50% of NPK and micronutrients" },
    ],
  },
  sorghum: {
    npkRatio: "15-15-15",
    npkPerHectare: 90,
    organicPerHectare: 1300,
    microPerHectare: 2,
    npkPrice: 350,
    organicPrice: 50,
    microPrice: 800,
    schedule: [
      { time: "At planting", action: "Apply all organic fertilizer and 50% of NPK" },
      { time: "5 weeks after planting", action: "Apply remaining 50% of NPK and micronutrients" },
    ],
  },
  plantain: {
    npkRatio: "17-17-17",
    npkPerHectare: 250,
    organicPerHectare: 4000,
    microPerHectare: 8,
    npkPrice: 350,
    organicPrice: 50,
    microPrice: 800,
    schedule: [
      { time: "At planting", action: "Apply 50% of organic fertilizer" },
      { time: "2 months after planting", action: "Apply remaining organic fertilizer and 50% of NPK" },
      { time: "4 months after planting", action: "Apply remaining 50% of NPK and micronutrients" },
    ],
  },
  cocoa: {
    npkRatio: "10-5-20",
    npkPerHectare: 300,
    organicPerHectare: 5000,
    microPerHectare: 10,
    npkPrice: 350,
    organicPrice: 50,
    microPrice: 800,
    schedule: [
      { time: "Beginning of rainy season", action: "Apply 50% of organic fertilizer" },
      { time: "Mid rainy season", action: "Apply remaining organic fertilizer and 50% of NPK" },
      { time: "End of rainy season", action: "Apply remaining 50% of NPK and micronutrients" },
    ],
  },
  palm: {
    npkRatio: "17-10-25",
    npkPerHectare: 400,
    organicPerHectare: 6000,
    microPerHectare: 12,
    npkPrice: 350,
    organicPrice: 50,
    microPrice: 800,
    schedule: [
      { time: "Beginning of rainy season", action: "Apply 40% of organic fertilizer and 30% of NPK" },
      { time: "Mid rainy season", action: "Apply 40% of organic fertilizer and 40% of NPK" },
      { time: "End of rainy season", action: "Apply remaining fertilizers and micronutrients" },
    ],
  },
  tomato: {
    npkRatio: "15-15-15",
    npkPerHectare: 300,
    organicPerHectare: 3000,
    microPerHectare: 8,
    npkPrice: 350,
    organicPrice: 50,
    microPrice: 800,
    schedule: [
      { time: "1 week before transplanting", action: "Apply all organic fertilizer" },
      { time: "At transplanting", action: "Apply 30% of NPK" },
      { time: "3 weeks after transplanting", action: "Apply 40% of NPK" },
      { time: "6 weeks after transplanting", action: "Apply remaining 30% of NPK and micronutrients" },
    ],
  },
  pepper: {
    npkRatio: "15-15-15",
    npkPerHectare: 250,
    organicPerHectare: 2500,
    microPerHectare: 6,
    npkPrice: 350,
    organicPrice: 50,
    microPrice: 800,
    schedule: [
      { time: "1 week before transplanting", action: "Apply all organic fertilizer" },
      { time: "At transplanting", action: "Apply 40% of NPK" },
      { time: "4 weeks after transplanting", action: "Apply 40% of NPK" },
      { time: "8 weeks after transplanting", action: "Apply remaining 20% of NPK and micronutrients" },
    ],
  },
  okra: {
    npkRatio: "15-15-15",
    npkPerHectare: 200,
    organicPerHectare: 2000,
    microPerHectare: 5,
    npkPrice: 350,
    organicPrice: 50,
    microPrice: 800,
    schedule: [
      { time: "At planting", action: "Apply all organic fertilizer and 50% of NPK" },
      { time: "4 weeks after planting", action: "Apply remaining 50% of NPK and micronutrients" },
    ],
  },
  cucumber: {
    npkRatio: "15-15-15",
    npkPerHectare: 180,
    organicPerHectare: 2200,
    microPerHectare: 4,
    npkPrice: 350,
    organicPrice: 50,
    microPrice: 800,
    schedule: [
      { time: "At planting", action: "Apply all organic fertilizer and 60% of NPK" },
      { time: "3 weeks after planting", action: "Apply remaining 40% of NPK and micronutrients" },
    ],
  },
}

// Unit conversion factors to hectares
const unitConversions = {
  hectares: 1,
  acres: 0.404686,
  plots: 0.0465, // Nigerian standard plot (50x100 feet)
}

// Soil and season adjustment factors
const adjustmentFactors = {
  soil: {
    sandy: 1.2, // Sandy soil needs more fertilizer
    clay: 0.9, // Clay soil retains nutrients better
    loamy: 1.0, // Ideal soil
    laterite: 1.1, // Laterite needs slightly more
  },
  season: {
    dry: 1.1, // Dry season needs more due to less organic matter
    wet: 1.0, // Wet season is optimal
  },
  previousCrop: {
    none: 1.0,
    legume: 0.8, // Legumes fix nitrogen, reducing N requirement
    cereal: 1.1, // Cereals deplete soil more
    root: 1.0,
  },
}

// Fertilizer Calculator Functions
function handleFertilizerCalculation(event) {
  event.preventDefault()

  const cropType = document.getElementById("cropType").value
  const farmSize = Number.parseFloat(document.getElementById("farmSize").value)
  const sizeUnit = document.getElementById("sizeUnit").value
  const soilType = document.getElementById("soilType").value
  const season = document.getElementById("season").value
  const previousCrop = document.getElementById("previousCrop").value

  if (!cropType || !farmSize || !sizeUnit || !soilType || !season) {
    alert("Please fill in all required fields")
    return
  }

  calculateFertilizer(cropType, farmSize, sizeUnit, soilType, season, previousCrop)
}

function calculateFertilizer(cropType, farmSize, sizeUnit, soilType, season, previousCrop) {
  const crop = cropData[cropType]
  if (!crop) return

  // Convert farm size to hectares
  const farmSizeInHectares = farmSize * unitConversions[sizeUnit]

  // Calculate adjustment factor
  const soilFactor = adjustmentFactors.soil[soilType] || 1.0
  const seasonFactor = adjustmentFactors.season[season] || 1.0
  const cropFactor = adjustmentFactors.previousCrop[previousCrop] || 1.0
  const totalAdjustment = soilFactor * seasonFactor * cropFactor

  // Calculate fertilizer amounts
  const npkAmount = Math.round(crop.npkPerHectare * farmSizeInHectares * totalAdjustment)
  const organicAmount = Math.round(crop.organicPerHectare * farmSizeInHectares * totalAdjustment)
  const microAmount = Math.round(crop.microPerHectare * farmSizeInHectares * totalAdjustment)

  // Calculate costs
  const npkCost = npkAmount * crop.npkPrice
  const organicCost = organicAmount * crop.organicPrice
  const microCost = microAmount * crop.microPrice
  const totalCost = npkCost + organicCost + microCost

  // Display results
  displayFertilizerResults({
    crop: cropType,
    farmSize: farmSizeInHectares,
    npkAmount,
    organicAmount,
    microAmount,
    npkRatio: crop.npkRatio,
    npkCost,
    organicCost,
    microCost,
    totalCost,
    schedule: crop.schedule,
  })

  // Update user stats
  if (currentUser) {
    currentUser.stats.calculations++
    updateUserStats("calculations", currentUser.stats.calculations)
    addActivity(`Calculated fertilizer for ${cropType} on ${farmSizeInHectares.toFixed(2)} hectares`)
    updateDashboard()
  }
}

function displayFertilizerResults(results) {
  // Update amounts
  document.getElementById("npkAmount").textContent = results.npkAmount
  document.getElementById("organicAmount").textContent = results.organicAmount
  document.getElementById("microAmount").textContent = results.microAmount

  // Update ratios and types
  document.getElementById("npkRatio").textContent = results.npkRatio
  document.getElementById("organicType").textContent = "Compost/Manure"
  document.getElementById("microType").textContent = "Zinc, Boron, Iron"

  // Update costs
  document.getElementById("npkCost").textContent = `₦${results.npkCost.toLocaleString()}`
  document.getElementById("organicCost").textContent = `₦${results.organicCost.toLocaleString()}`
  document.getElementById("microCost").textContent = `₦${results.microCost.toLocaleString()}`
  document.getElementById("totalCost").textContent = `₦${results.totalCost.toLocaleString()}`

  // Update schedule
  const scheduleList = document.getElementById("scheduleList")
  scheduleList.innerHTML = results.schedule
    .map(
      (item) => `
      <div class="schedule-item">
          <div class="schedule-time">${item.time}</div>
          <div class="schedule-action">${item.action}</div>
      </div>
  `,
    )
    .join("")

  // Show results
  document.getElementById("calculatorResults").style.display = "block"

  // Scroll to results
  document.getElementById("calculatorResults").scrollIntoView({
    behavior: "smooth",
    block: "start",
  })
}

function saveCalculation() {
  if (!currentUser) {
    alert("Please log in to save calculations")
    return
  }

  const calculationData = {
    id: Date.now(),
    timestamp: new Date().toISOString(),
    cropType: document.getElementById("cropType").value,
    farmSize: document.getElementById("farmSize").value,
    sizeUnit: document.getElementById("sizeUnit").value,
    soilType: document.getElementById("soilType").value,
    season: document.getElementById("season").value,
    previousCrop: document.getElementById("previousCrop").value,
    results: {
      npkAmount: document.getElementById("npkAmount").textContent,
      organicAmount: document.getElementById("organicAmount").textContent,
      microAmount: document.getElementById("microAmount").textContent,
      totalCost: document.getElementById("totalCost").textContent,
    },
  }

  // Save to user's calculations history
  const userCalculations = JSON.parse(localStorage.getItem("userCalculations")) || {}
  if (!userCalculations[currentUser.id]) {
    userCalculations[currentUser.id] = []
  }

  userCalculations[currentUser.id].push(calculationData)
  localStorage.setItem("userCalculations", JSON.stringify(userCalculations))

  addActivity("Saved fertilizer calculation to history")
  alert("Calculation saved successfully!")
}

function printResults() {
  const resultsSection = document.getElementById("calculatorResults")
  const printWindow = window.open("", "_blank")

  printWindow.document.write(`
      <html>
          <head>
              <title>Fertilizer Calculation Results</title>
              <style>
                  body { font-family: Arial, sans-serif; margin: 20px; }
                  .header { text-align: center; margin-bottom: 30px; }
                  .results-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin-bottom: 30px; }
                  .result-card { border: 1px solid #ddd; padding: 20px; border-radius: 8px; }
                  .cost-breakdown { margin: 20px 0; }
                  .schedule-item { margin: 10px 0; padding: 10px; background: #f5f5f5; border-radius: 5px; }
              </style>
          </head>
          <body>
              <div class="header">
                  <h1>AgriYield Pro - Fertilizer Calculation Results</h1>
                  <p>Generated on: ${new Date().toLocaleDateString()}</p>
              </div>
              ${resultsSection.innerHTML}
          </body>
      </html>
  `)

  printWindow.document.close()
  printWindow.print()
}

// GPS Functions
function getCurrentLocation() {
  if (!navigator.geolocation) {
    alert("Geolocation is not supported by this browser.")
    return
  }

  document.getElementById("currentLatitude").textContent = "Getting location..."
  document.getElementById("currentLongitude").textContent = "Getting location..."
  document.getElementById("gpsAccuracy").textContent = "Getting location..."

  navigator.geolocation.getCurrentPosition(
    (position) => {
      currentPosition = position
      isLocationEnabled = true

      const lat = position.coords.latitude.toFixed(6)
      const lng = position.coords.longitude.toFixed(6)
      const accuracy = Math.round(position.coords.accuracy)

      document.getElementById("currentLatitude").textContent = lat
      document.getElementById("currentLongitude").textContent = lng
      document.getElementById("gpsAccuracy").textContent = `±${accuracy}m`

      initializeMap(lat, lng)
      addActivity(`GPS location acquired: ${lat}, ${lng}`)
    },
    (error) => {
      let errorMessage = "Unable to get location: "
      switch (error.code) {
        case error.PERMISSION_DENIED:
          errorMessage += "Location access denied by user."
          break
        case error.POSITION_UNAVAILABLE:
          errorMessage += "Location information unavailable."
          break
        case error.TIMEOUT:
          errorMessage += "Location request timed out."
          break
        default:
          errorMessage += "Unknown error occurred."
          break
      }

      alert(errorMessage)
      document.getElementById("currentLatitude").textContent = "--"
      document.getElementById("currentLongitude").textContent = "--"
      document.getElementById("gpsAccuracy").textContent = "--"
    },
    {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 60000,
    },
  )
}

function initializeMap(lat, lng) {
  const mapElement = document.getElementById("farmMap")
  mapElement.innerHTML = `
    <div class="interactive-map" style="width: 100%; height: 100%; background: linear-gradient(45deg, #e8f5e8, #f0f8f0); position: relative; display: flex; align-items: center; justify-content: center;">
      <div style="text-align: center; color: var(--army-green);">
        <i class="fas fa-map-marked-alt" style="font-size: 48px; margin-bottom: 15px; color: var(--light-green);"></i>
        <p style="font-size: 18px; font-weight: 600; margin-bottom: 10px;">Interactive Map Initialized</p>
        <p style="font-size: 14px; margin-bottom: 10px;">Current Location: ${lat}, ${lng}</p>
        <p style="font-size: 12px; color: var(--dark-gray); font-style: italic;">Click "Start Measurement" to begin mapping your farm</p>
      </div>
    </div>
  `
}

// Land Measurement Functions
function startMeasurement() {
  if (!isLocationEnabled) {
    alert("Please get your current location first.")
    return
  }

  isMeasuring = true
  measurementPoints = []

  document.getElementById("measurementStatus").textContent = 'Measurement active - Click "Add Point" at each corner'
  document.getElementById("addPointBtn").disabled = false
  document.getElementById("finishBtn").disabled = false

  // Start watching position for continuous updates
  if (navigator.geolocation) {
    watchId = navigator.geolocation.watchPosition(
      (position) => {
        currentPosition = position
        updateCurrentCoordinates(position)
      },
      (error) => {
        console.log("Position watch error:", error)
      },
      {
        enableHighAccuracy: true,
        timeout: 5000,
        maximumAge: 1000,
      },
    )
  }

  // Update map to show measurement mode
  const mapElement = document.getElementById("farmMap")
  mapElement.classList.add("measuring-active")

  addActivity("Started land measurement")
}

function addPoint() {
  if (!isMeasuring || !currentPosition) {
    alert("Please start measurement and ensure GPS is active.")
    return
  }

  const point = {
    id: measurementPoints.length + 1,
    latitude: currentPosition.coords.latitude,
    longitude: currentPosition.coords.longitude,
    accuracy: currentPosition.coords.accuracy,
    timestamp: new Date().toISOString(),
  }

  measurementPoints.push(point)

  // Update UI
  document.getElementById("pointCount").textContent = `Points: ${measurementPoints.length}`

  // Add visual point to map
  addPointToMap(point)

  // Update coordinates list
  updateCoordinatesList()

  addActivity(`Added measurement point ${measurementPoints.length}`)
}

function addPointToMap(point) {
  const mapElement = document.getElementById("farmMap")

  // Create point marker (simplified visual representation)
  const pointMarker = document.createElement("div")
  pointMarker.className = "measurement-point"
  pointMarker.style.left = `${20 + (measurementPoints.length - 1) * 60}px`
  pointMarker.style.top = `${100 + Math.sin(measurementPoints.length) * 50}px`
  pointMarker.title = `Point ${point.id}: ${point.latitude.toFixed(6)}, ${point.longitude.toFixed(6)}`

  mapElement.appendChild(pointMarker)

  // Draw line to previous point
  if (measurementPoints.length > 1) {
    drawLineBetweenPoints(measurementPoints.length - 2, measurementPoints.length - 1)
  }
}

function drawLineBetweenPoints(index1, index2) {
  const mapElement = document.getElementById("farmMap")

  const x1 = 20 + index1 * 60
  const y1 = 100 + Math.sin(index1 + 1) * 50
  const x2 = 20 + index2 * 60
  const y2 = 100 + Math.sin(index2 + 1) * 50

  const length = Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2))
  const angle = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI

  const line = document.createElement("div")
  line.className = "measurement-line"
  line.style.left = `${x1}px`
  line.style.top = `${y1}px`
  line.style.width = `${length}px`
  line.style.transform = `rotate(${angle}deg)`

  mapElement.appendChild(line)
}

function finishMeasurement() {
  if (measurementPoints.length < 3) {
    alert("Please add at least 3 points to calculate area.")
    return
  }

  isMeasuring = false

  // Stop watching position
  if (watchId) {
    navigator.geolocation.clearWatch(watchId)
    watchId = null
  }

  // Close the polygon by connecting last point to first
  if (measurementPoints.length > 2) {
    drawLineBetweenPoints(measurementPoints.length - 1, 0)
  }

  // Calculate area and perimeter
  const results = calculateAreaAndPerimeter(measurementPoints)

  // Display results
  displayMeasurementResults(results)

  // Update UI
  document.getElementById("measurementStatus").textContent = "Measurement completed"
  document.getElementById("addPointBtn").disabled = true
  document.getElementById("finishBtn").disabled = true

  const mapElement = document.getElementById("farmMap")
  mapElement.classList.remove("measuring-active")

  // Update user stats
  if (currentUser) {
    currentUser.stats.measurements++
    currentUser.stats.totalFarmSize += results.hectares
    updateUserStats("measurements", currentUser.stats.measurements)
    updateUserStats("totalFarmSize", currentUser.stats.totalFarmSize)
    updateDashboard()
  }

  addActivity(`Completed land measurement: ${results.hectares.toFixed(2)} hectares`)
}

function clearMeasurement() {
  isMeasuring = false
  measurementPoints = []

  if (watchId) {
    navigator.geolocation.clearWatch(watchId)
    watchId = null
  }

  // Reset UI
  document.getElementById("measurementStatus").textContent = "Ready to start measurement"
  document.getElementById("pointCount").textContent = "Points: 0"
  document.getElementById("addPointBtn").disabled = true
  document.getElementById("finishBtn").disabled = true

  // Clear map
  const mapElement = document.getElementById("farmMap")
  mapElement.classList.remove("measuring-active")
  const points = mapElement.querySelectorAll(".measurement-point, .measurement-line")
  points.forEach((point) => point.remove())

  // Hide results
  document.getElementById("measurementResults").style.display = "none"

  // Clear coordinates list
  document.getElementById("coordinatesList").innerHTML = ""
}

function updateCurrentCoordinates(position) {
  const lat = position.coords.latitude.toFixed(6)
  const lng = position.coords.longitude.toFixed(6)
  const accuracy = Math.round(position.coords.accuracy)

  document.getElementById("currentLatitude").textContent = lat
  document.getElementById("currentLongitude").textContent = lng
  document.getElementById("gpsAccuracy").textContent = `±${accuracy}m`
}

function updateCoordinatesList() {
  const coordinatesList = document.getElementById("coordinatesList")

  coordinatesList.innerHTML = measurementPoints
    .map(
      (point, index) => `
    <div class="coordinate-row">
      <span>Point ${point.id}:</span>
      <span>${point.latitude.toFixed(6)}, ${point.longitude.toFixed(6)}</span>
      <span>±${Math.round(point.accuracy)}m</span>
    </div>
  `,
    )
    .join("")
}

// Area and Perimeter Calculation using Shoelace Formula
function calculateAreaAndPerimeter(points) {
  if (points.length < 3) return { hectares: 0, acres: 0, sqMeters: 0, plots: 0, perimeter: 0 }

  // Convert lat/lng to approximate meters using simple projection
  // Note: This is a simplified calculation for demonstration
  const earthRadius = 6371000 // meters
  const avgLat = points.reduce((sum, p) => sum + p.latitude, 0) / points.length
  const latToMeters = (Math.PI * earthRadius) / 180
  const lngToMeters = latToMeters * Math.cos((avgLat * Math.PI) / 180)

  // Convert to meter coordinates
  const meterPoints = points.map((p) => ({
    x: p.longitude * lngToMeters,
    y: p.latitude * latToMeters,
  }))

  // Calculate area using Shoelace formula
  let area = 0
  for (let i = 0; i < meterPoints.length; i++) {
    const j = (i + 1) % meterPoints.length
    area += meterPoints[i].x * meterPoints[j].y
    area -= meterPoints[j].x * meterPoints[i].y
  }
  area = Math.abs(area) / 2

  // Calculate perimeter
  let perimeter = 0
  for (let i = 0; i < meterPoints.length; i++) {
    const j = (i + 1) % meterPoints.length
    const dx = meterPoints[j].x - meterPoints[i].x
    const dy = meterPoints[j].y - meterPoints[i].y
    perimeter += Math.sqrt(dx * dx + dy * dy)
  }

  // Convert to different units
  const sqMeters = area
  const hectares = sqMeters / 10000
  const acres = hectares * 2.47105
  const plots = hectares / 0.0465 // Nigerian standard plot

  return {
    sqMeters: Math.round(sqMeters),
    hectares: hectares,
    acres: acres,
    plots: plots,
    perimeter: Math.round(perimeter),
    perimeterKm: perimeter / 1000,
    perimeterFeet: perimeter * 3.28084,
  }
}

function displayMeasurementResults(results) {
  // Update area measurements
  document.getElementById("areaHectares").textContent = results.hectares.toFixed(3)
  document.getElementById("areaAcres").textContent = results.acres.toFixed(3)
  document.getElementById("areaSqMeters").textContent = results.sqMeters.toLocaleString()
  document.getElementById("areaPlots").textContent = results.plots.toFixed(1)

  // Update perimeter measurements
  document.getElementById("perimeterMeters").textContent = results.perimeter.toLocaleString()
  document.getElementById("perimeterKm").textContent = results.perimeterKm.toFixed(3)
  document.getElementById("perimeterFeet").textContent = Math.round(results.perimeterFeet).toLocaleString()

  // Update details
  document.getElementById("totalPoints").textContent = measurementPoints.length
  document.getElementById("measurementDate").textContent = new Date().toLocaleDateString()
  document.getElementById("measurementAccuracy").textContent =
    `±${Math.round(measurementPoints.reduce((sum, p) => sum + p.accuracy, 0) / measurementPoints.length)}m avg`

  // Calculate agricultural estimates
  const hectares = results.hectares
  document.getElementById("seedEstimate").textContent = `${(hectares * 25).toFixed(1)} kg` // 25kg/ha for maize
  document.getElementById("yieldEstimate").textContent = `${(hectares * 3.5).toFixed(1)} tons` // 3.5 tons/ha average
  document.getElementById("laborEstimate").textContent = `${Math.round(hectares * 15)} days` // 15 days/ha
  document.getElementById("irrigationEstimate").textContent = `${Math.round(hectares * 4)} units` // 4 sprinklers/ha

  // Show results
  document.getElementById("measurementResults").style.display = "block"

  // Scroll to results
  document.getElementById("measurementResults").scrollIntoView({
    behavior: "smooth",
    block: "start",
  })
}

function saveMeasurement() {
  if (!currentUser || measurementPoints.length === 0) {
    alert("Please log in and complete a measurement first")
    return
  }

  const results = calculateAreaAndPerimeter(measurementPoints)

  const measurementData = {
    id: Date.now(),
    timestamp: new Date().toISOString(),
    points: measurementPoints,
    results: results,
    location: currentUser.farmLocation,
  }

  // Save to user's measurements history
  const userMeasurements = JSON.parse(localStorage.getItem("userMeasurements")) || {}
  if (!userMeasurements[currentUser.id]) {
    userMeasurements[currentUser.id] = []
  }

  userMeasurements[currentUser.id].push(measurementData)
  localStorage.setItem("userMeasurements", JSON.stringify(userMeasurements))

  addActivity(`Saved land measurement: ${results.hectares.toFixed(2)} hectares`)
  updateMeasurementHistory()
  alert("Measurement saved successfully!")
}

function exportMeasurement() {
  if (measurementPoints.length === 0) {
    alert("No measurement data to export")
    return
  }

  const results = calculateAreaAndPerimeter(measurementPoints)

  const exportData = {
    measurement: {
      date: new Date().toISOString(),
      location: currentUser ? currentUser.farmLocation : "Unknown",
      points: measurementPoints,
      results: results,
    },
  }

  const dataStr = JSON.stringify(exportData, null, 2)
  const dataBlob = new Blob([dataStr], { type: "application/json" })

  const link = document.createElement("a")
  link.href = URL.createObjectURL(dataBlob)
  link.download = `farm_measurement_${new Date().toISOString().split("T")[0]}.json`
  link.click()

  addActivity("Exported measurement data")
}

function printMeasurement() {
  const resultsSection = document.getElementById("measurementResults")
  const printWindow = window.open("", "_blank")

  printWindow.document.write(`
    <html>
      <head>
        <title>Land Measurement Results</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          .header { text-align: center; margin-bottom: 30px; }
          .results-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin-bottom: 30px; }
          .result-card { border: 1px solid #ddd; padding: 20px; border-radius: 8px; }
          .coordinates-table { margin: 20px 0; }
          .coordinate-row { margin: 5px 0; font-family: monospace; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>AgriYield Pro - Land Measurement Results</h1>
          <p>Generated on: ${new Date().toLocaleDateString()}</p>
        </div>
        ${resultsSection.innerHTML}
      </body>
    </html>
  `)

  printWindow.document.close()
  printWindow.print()
}

function updateMeasurementHistory() {
  if (!currentUser) return

  const userMeasurements = JSON.parse(localStorage.getItem("userMeasurements")) || {}
  const measurements = userMeasurements[currentUser.id] || []

  const historyList = document.getElementById("measurementHistoryList")

  if (measurements.length === 0) {
    historyList.innerHTML = '<p class="no-measurements">No measurements recorded yet</p>'
    return
  }

  const recentMeasurements = measurements.slice(-5).reverse()
  historyList.innerHTML = recentMeasurements
    .map(
      (measurement) => `
    <div class="history-item">
      <div class="history-info">
        <h4>${measurement.results.hectares.toFixed(2)} Hectares</h4>
        <p>Date: ${new Date(measurement.timestamp).toLocaleDateString()}</p>
        <p>Points: ${measurement.points.length}</p>
        <p>Perimeter: ${measurement.results.perimeter}m</p>
      </div>
      <div class="history-actions">
        <button class="btn-secondary" onclick="viewMeasurement('${measurement.id}')">
          <i class="fas fa-eye"></i>
          View
        </button>
      </div>
    </div>
  `,
    )
    .join("")
}

function viewMeasurement(measurementId) {
  // This would load and display a specific measurement
  alert(`Viewing measurement ${measurementId} - Feature coming soon!`)
}

// Agricultural Information Functions
function switchInfoCategory(categoryName) {
  // Hide all content sections
  const contentSections = document.querySelectorAll(".info-content-section")
  contentSections.forEach((section) => section.classList.remove("active"))

  // Show selected content section
  document.getElementById(categoryName + "Content").classList.add("active")

  // Update category cards
  const categoryCards = document.querySelectorAll(".category-card")
  categoryCards.forEach((card) => card.classList.remove("active"))
  document.querySelector(`[data-category="${categoryName}"]`).classList.add("active")

  // Add activity
  if (currentUser) {
    addActivity(`Viewed ${categoryName} information`)
  }
}

// Profile Management Functions
function loadUserProfile() {
  if (!currentUser) return

  // Load personal information
  document.getElementById("profileUserName").textContent = `${currentUser.firstName} ${currentUser.lastName}`
  document.getElementById("profileUserEmail").textContent = currentUser.email
  document.getElementById("memberSince").textContent = new Date(currentUser.joinDate).getFullYear()

  // Load profile stats
  document.getElementById("profileCalculations").textContent = currentUser.stats.calculations
  document.getElementById("profileMeasurements").textContent = currentUser.stats.measurements
  document.getElementById("profileFarmSize").textContent = currentUser.stats.totalFarmSize.toFixed(2)

  // Load form data
  document.getElementById("editFirstName").value = currentUser.firstName
  document.getElementById("editLastName").value = currentUser.lastName
  document.getElementById("editEmail").value = currentUser.email
  document.getElementById("editPhone").value = currentUser.phone || ""
  document.getElementById("editLocation").value = currentUser.farmLocation

  // Load farming details if they exist
  if (currentUser.farmingDetails) {
    document.getElementById("farmingExperience").value = currentUser.farmingDetails.experience || ""
    document.getElementById("farmingType").value = currentUser.farmingDetails.type || ""
    document.getElementById("totalLandSize").value = currentUser.farmingDetails.landSize || ""
    document.getElementById("landSizeUnit").value = currentUser.farmingDetails.landUnit || "hectares"

    // Load primary crops
    if (currentUser.farmingDetails.primaryCrops) {
      currentUser.farmingDetails.primaryCrops.forEach((crop) => {
        const checkbox = document.querySelector(`input[value="${crop}"]`)
        if (checkbox) checkbox.checked = true
      })
    }
  }

  // Load preferences if they exist
  if (currentUser.preferences) {
    document.getElementById("preferredLanguage").value = currentUser.preferences.language || "english"
    document.getElementById("preferredUnits").value = currentUser.preferences.units || "metric"
    document.getElementById("emailNotifications").checked = currentUser.preferences.emailNotifications !== false
    document.getElementById("marketUpdates").checked = currentUser.preferences.marketUpdates !== false
    document.getElementById("weatherAlerts").checked = currentUser.preferences.weatherAlerts !== false
    document.getElementById("farmingTips").checked = currentUser.preferences.farmingTips !== false
  }
}

function handlePersonalInfoUpdate(event) {
  event.preventDefault()

  if (!currentUser) return

  const firstName = document.getElementById("editFirstName").value
  const lastName = document.getElementById("editLastName").value
  const email = document.getElementById("editEmail").value
  const phone = document.getElementById("editPhone").value
  const location = document.getElementById("editLocation").value

  // Check if email is already taken by another user
  const existingUser = users.find((u) => u.email === email && u.id !== currentUser.id)
  if (existingUser) {
    alert("This email is already taken by another user.")
    return
  }

  // Update user data
  currentUser.firstName = firstName
  currentUser.lastName = lastName
  currentUser.email = email
  currentUser.phone = phone
  currentUser.farmLocation = location

  // Update in users array
  const userIndex = users.findIndex((u) => u.id === currentUser.id)
  if (userIndex !== -1) {
    users[userIndex] = currentUser
    localStorage.setItem("agriUsers", JSON.stringify(users))
  }

  localStorage.setItem("currentUser", JSON.stringify(currentUser))

  // Update profile display
  loadUserProfile()
  updateDashboard()

  addActivity("Updated personal information")
  alert("Personal information updated successfully!")
}

function handleFarmingDetailsUpdate(event) {
  event.preventDefault()

  if (!currentUser) return

  const experience = document.getElementById("farmingExperience").value
  const farmingType = document.getElementById("farmingType").value
  const landSize = document.getElementById("totalLandSize").value
  const landUnit = document.getElementById("landSizeUnit").value

  // Get selected primary crops
  const primaryCrops = []
  document.querySelectorAll('#farmingDetailsForm input[type="checkbox"]:checked').forEach((checkbox) => {
    primaryCrops.push(checkbox.value)
  })

  // Initialize farming details if not exists
  if (!currentUser.farmingDetails) {
    currentUser.farmingDetails = {}
  }

  currentUser.farmingDetails.experience = experience
  currentUser.farmingDetails.type = farmingType
  currentUser.farmingDetails.landSize = landSize
  currentUser.farmingDetails.landUnit = landUnit
  currentUser.farmingDetails.primaryCrops = primaryCrops

  // Update in users array
  const userIndex = users.findIndex((u) => u.id === currentUser.id)
  if (userIndex !== -1) {
    users[userIndex] = currentUser
    localStorage.setItem("agriUsers", JSON.stringify(users))
  }

  localStorage.setItem("currentUser", JSON.stringify(currentUser))

  addActivity("Updated farming details")
  alert("Farming details updated successfully!")
}

function handlePreferencesUpdate(event) {
  event.preventDefault()

  if (!currentUser) return

  const language = document.getElementById("preferredLanguage").value
  const units = document.getElementById("preferredUnits").value
  const emailNotifications = document.getElementById("emailNotifications").checked
  const marketUpdates = document.getElementById("marketUpdates").checked
  const weatherAlerts = document.getElementById("weatherAlerts").checked
  const farmingTips = document.getElementById("farmingTips").checked

  // Initialize preferences if not exists
  if (!currentUser.preferences) {
    currentUser.preferences = {}
  }

  currentUser.preferences.language = language
  currentUser.preferences.units = units
  currentUser.preferences.emailNotifications = emailNotifications
  currentUser.preferences.marketUpdates = marketUpdates
  currentUser.preferences.weatherAlerts = weatherAlerts
  currentUser.preferences.farmingTips = farmingTips

  // Update in users array
  const userIndex = users.findIndex((u) => u.id === currentUser.id)
  if (userIndex !== -1) {
    users[userIndex] = currentUser
    localStorage.setItem("agriUsers", JSON.stringify(users))
  }

  localStorage.setItem("currentUser", JSON.stringify(currentUser))

  addActivity("Updated preferences")
  alert("Preferences updated successfully!")
}

function handlePasswordChange(event) {
  event.preventDefault()

  if (!currentUser) return

  const currentPassword = document.getElementById("currentPassword").value
  const newPassword = document.getElementById("newPassword").value
  const confirmNewPassword = document.getElementById("confirmNewPassword").value

  // Verify current password
  if (currentPassword !== currentUser.password) {
    alert("Current password is incorrect.")
    return
  }

  // Verify new passwords match
  if (newPassword !== confirmNewPassword) {
    alert("New passwords do not match.")
    return
  }

  // Validate new password strength
  if (newPassword.length < 6) {
    alert("New password must be at least 6 characters long.")
    return
  }

  // Update password
  currentUser.password = newPassword

  // Update in users array
  const userIndex = users.findIndex((u) => u.id === currentUser.id)
  if (userIndex !== -1) {
    users[userIndex] = currentUser
    localStorage.setItem("agriUsers", JSON.stringify(users))
  }

  localStorage.setItem("currentUser", JSON.stringify(currentUser))

  // Clear form
  document.getElementById("passwordChangeForm").reset()

  addActivity("Changed account password")
  alert("Password changed successfully!")
}

function exportUserData() {
  if (!currentUser) return

  const userData = {
    profile: currentUser,
    activities: userActivities[currentUser.id] || [],
    calculations: JSON.parse(localStorage.getItem("userCalculations"))?.[currentUser.id] || [],
    measurements: JSON.parse(localStorage.getItem("userMeasurements"))?.[currentUser.id] || [],
    exportDate: new Date().toISOString(),
  }

  const dataStr = JSON.stringify(userData, null, 2)
  const dataBlob = new Blob([dataStr], { type: "application/json" })

  const link = document.createElement("a")
  link.href = URL.createObjectURL(dataBlob)
  link.download = `agri_data_${currentUser.firstName}_${new Date().toISOString().split("T")[0]}.json`
  link.click()

  addActivity("Exported user data")
}

function deleteAccount() {
  if (!currentUser) return

  const confirmation = prompt(
    'Are you sure you want to delete your account? This action cannot be undone. Type "DELETE" to confirm:',
  )

  if (confirmation === "DELETE") {
    // Remove user from users array
    const userIndex = users.findIndex((u) => u.id === currentUser.id)
    if (userIndex !== -1) {
      users.splice(userIndex, 1)
      localStorage.setItem("agriUsers", JSON.stringify(users))
    }

    // Remove user data
    delete userActivities[currentUser.id]
    localStorage.setItem("userActivities", JSON.stringify(userActivities))

    const userCalculations = JSON.parse(localStorage.getItem("userCalculations")) || {}
    delete userCalculations[currentUser.id]
    localStorage.setItem("userCalculations", JSON.stringify(userCalculations))

    const userMeasurements = JSON.parse(localStorage.getItem("userMeasurements")) || {}
    delete userMeasurements[currentUser.id]
    localStorage.setItem("userMeasurements", JSON.stringify(userMeasurements))

    // Clear current user
    localStorage.removeItem("currentUser")
    currentUser = null

    alert("Your account has been deleted successfully.")
    showLanding()
  }
}

function switchProfileTab(tabName) {
  // Hide all tab contents
  const tabContents = document.querySelectorAll(".tab-content")
  tabContents.forEach((content) => content.classList.remove("active"))

  // Show selected tab content
  document.getElementById(tabName + "Tab").classList.add("active")

  // Update tab buttons
  const tabButtons = document.querySelectorAll(".profile-tab")
  tabButtons.forEach((button) => button.classList.remove("active"))
  document.querySelector(`[data-tab="${tabName}"]`).classList.add("active")
}

// History Management Functions
function loadActivityHistory() {
  if (!currentUser) return

  const activities = userActivities[currentUser.id] || []
  const calculations = JSON.parse(localStorage.getItem("userCalculations"))?.[currentUser.id] || []
  const measurements = JSON.parse(localStorage.getItem("userMeasurements"))?.[currentUser.id] || []

  // Load activities timeline
  loadActivitiesTimeline(activities)

  // Load calculations history
  loadCalculationsHistory(calculations)

  // Load measurements history
  loadMeasurementsHistory(measurements)
}

function loadActivitiesTimeline(activities) {
  const timeline = document.getElementById("activitiesTimeline")

  if (activities.length === 0) {
    timeline.innerHTML = `
      <div class="no-history">
        <i class="fas fa-history"></i>
        <h3>No Activities Yet</h3>
        <p>Start using AgriYield Pro to see your activity history here.</p>
      </div>
    `
    return
  }

  const sortedActivities = activities.slice().reverse()

  timeline.innerHTML = sortedActivities
    .map((activity) => {
      const activityType = getActivityType(activity.description)
      return `
      <div class="timeline-item">
        <div class="timeline-header">
          <div class="timeline-title">${activity.description}</div>
          <div class="timeline-date">${formatDate(activity.timestamp)}</div>
        </div>
        <div class="timeline-type ${activityType}">${activityType.charAt(0).toUpperCase() + activityType.slice(1)}</div>
      </div>
    `
    })
    .join("")
}

function loadCalculationsHistory(calculations) {
  const historyContainer = document.getElementById("calculationsHistory")

  if (calculations.length === 0) {
    historyContainer.innerHTML = `
      <div class="no-history">
        <i class="fas fa-calculator"></i>
        <h3>No Calculations Yet</h3>
        <p>Use the fertilizer calculator to see your calculation history here.</p>
      </div>
    `
    return
  }

  const sortedCalculations = calculations.slice().reverse()

  historyContainer.innerHTML = sortedCalculations
    .map(
      (calc) => `
    <div class="history-card">
      <div class="history-card-header">
        <div class="history-card-title">Fertilizer Calculation - ${calc.cropType.charAt(0).toUpperCase() + calc.cropType.slice(1)}</div>
        <div class="history-card-date">${formatDate(calc.timestamp)}</div>
      </div>
      <div class="history-card-content">
        <div class="history-detail">
          <span class="history-detail-label">Farm Size:</span>
          <span class="history-detail-value">${calc.farmSize} ${calc.sizeUnit}</span>
        </div>
        <div class="history-detail">
          <span class="history-detail-label">Soil Type:</span>
          <span class="history-detail-value">${calc.soilType.charAt(0).toUpperCase() + calc.soilType.slice(1)}</span>
        </div>
        <div class="history-detail">
          <span class="history-detail-label">Season:</span>
          <span class="history-detail-value">${calc.season.charAt(0).toUpperCase() + calc.season.slice(1)}</span>
        </div>
        <div class="history-detail">
          <span class="history-detail-label">Total Cost:</span>
          <span class="history-detail-value">${calc.results.totalCost}</span>
        </div>
      </div>
      <div class="history-card-actions">
        <button class="btn-secondary" onclick="viewCalculation('${calc.id}')">
          <i class="fas fa-eye"></i>
          View Details
        </button>
      </div>
    </div>
  `,
    )
    .join("")
}

function loadMeasurementsHistory(measurements) {
  const historyContainer = document.getElementById("measurementsHistory")

  if (measurements.length === 0) {
    historyContainer.innerHTML = `
      <div class="no-history">
        <i class="fas fa-map-marked-alt"></i>
        <h3>No Measurements Yet</h3>
        <p>Use the GPS land measurement tool to see your measurement history here.</p>
      </div>
    `
    return
  }

  const sortedMeasurements = measurements.slice().reverse()

  historyContainer.innerHTML = sortedMeasurements
    .map(
      (measurement) => `
    <div class="history-card">
      <div class="history-card-header">
        <div class="history-card-title">Land Measurement - ${measurement.results.hectares.toFixed(2)} Hectares</div>
        <div class="history-card-date">${formatDate(measurement.timestamp)}</div>
      </div>
      <div class="history-card-content">
        <div class="history-detail">
          <span class="history-detail-label">Area:</span>
          <span class="history-detail-value">${measurement.results.hectares.toFixed(3)} hectares (${measurement.results.acres.toFixed(2)} acres)</span>
        </div>
        <div class="history-detail">
          <span class="history-detail-label">Perimeter:</span>
          <span class="history-detail-value">${measurement.results.perimeter}m (${measurement.results.perimeterKm.toFixed(2)} km)</span>
        </div>
        <div class="history-detail">
          <span class="history-detail-label">Points:</span>
          <span class="history-detail-value">${measurement.points.length} measurement points</span>
        </div>
        <div class="history-detail">
          <span class="history-detail-label">Location:</span>
          <span class="history-detail-value">${measurement.location || "Not specified"}</span>
        </div>
      </div>
      <div class="history-card-actions">
        <button class="btn-secondary" onclick="viewMeasurement('${measurement.id}')">
          <i class="fas fa-eye"></i>
          View Details
        </button>
      </div>
    </div>
  `,
    )
    .join("")
}

function getActivityType(description) {
  if (description.includes("Calculated fertilizer") || description.includes("fertilizer calculation")) {
    return "calculation"
  } else if (description.includes("measurement") || description.includes("GPS") || description.includes("land")) {
    return "measurement"
  } else if (
    description.includes("Logged in") ||
    description.includes("Created account") ||
    description.includes("Updated")
  ) {
    return "account"
  } else if (description.includes("Viewed") || description.includes("information")) {
    return "information"
  } else {
    return "general"
  }
}

function viewCalculation(calculationId) {
  if (!currentUser) return

  const calculations = JSON.parse(localStorage.getItem("userCalculations"))?.[currentUser.id] || []
  const calculation = calculations.find((calc) => calc.id == calculationId)

  if (!calculation) {
    alert("Calculation not found")
    return
  }

  // Switch to fertilizer section and populate form
  switchSection("fertilizer")

  // Populate form with saved data
  document.getElementById("cropType").value = calculation.cropType
  document.getElementById("farmSize").value = calculation.farmSize
  document.getElementById("sizeUnit").value = calculation.sizeUnit
  document.getElementById("soilType").value = calculation.soilType
  document.getElementById("season").value = calculation.season
  document.getElementById("previousCrop").value = calculation.previousCrop

  // Trigger calculation to show results
  calculateFertilizer(
    calculation.cropType,
    Number.parseFloat(calculation.farmSize),
    calculation.sizeUnit,
    calculation.soilType,
    calculation.season,
    calculation.previousCrop,
  )

  addActivity(`Viewed saved calculation for ${calculation.cropType}`)
}

function switchHistoryTab(tabName) {
  // Hide all tab contents
  const tabContents = document.querySelectorAll(".history-tab-content")
  tabContents.forEach((content) => content.classList.remove("active"))

  // Show selected tab content
  document.getElementById(tabName + "History").classList.add("active")

  // Update tab buttons
  const tabButtons = document.querySelectorAll(".history-tab")
  tabButtons.forEach((button) => button.classList.remove("active"))
  document.querySelector(`[data-history-tab="${tabName}"]`).classList.add("active")
}

function clearAllHistory() {
  if (!currentUser) return

  const confirmation = confirm("Are you sure you want to clear all your history? This action cannot be undone.")

  if (confirmation) {
    // Clear activities
    userActivities[currentUser.id] = []
    localStorage.setItem("userActivities", JSON.stringify(userActivities))

    // Clear calculations
    const userCalculations = JSON.parse(localStorage.getItem("userCalculations")) || {}
    userCalculations[currentUser.id] = []
    localStorage.setItem("userCalculations", JSON.stringify(userCalculations))

    // Clear measurements
    const userMeasurements = JSON.parse(localStorage.getItem("userMeasurements")) || {}
    userMeasurements[currentUser.id] = []
    localStorage.setItem("userMeasurements", JSON.stringify(userMeasurements))

    // Reset user stats
    currentUser.stats.calculations = 0
    currentUser.stats.measurements = 0
    currentUser.stats.totalFarmSize = 0

    // Update in users array
    const userIndex = users.findIndex((u) => u.id === currentUser.id)
    if (userIndex !== -1) {
      users[userIndex] = currentUser
      localStorage.setItem("agriUsers", JSON.stringify(users))
    }

    localStorage.setItem("currentUser", JSON.stringify(currentUser))

    // Reload history display
    loadActivityHistory()
    updateDashboard()

    alert("All history has been cleared successfully.")
  }
}

function exportHistory() {
  if (!currentUser) return

  const activities = userActivities[currentUser.id] || []
  const calculations = JSON.parse(localStorage.getItem("userCalculations"))?.[currentUser.id] || []
  const measurements = JSON.parse(localStorage.getItem("userMeasurements"))?.[currentUser.id] || []

  const historyData = {
    user: {
      name: `${currentUser.firstName} ${currentUser.lastName}`,
      email: currentUser.email,
      location: currentUser.farmLocation,
    },
    activities: activities,
    calculations: calculations,
    measurements: measurements,
    exportDate: new Date().toISOString(),
    totalActivities: activities.length,
    totalCalculations: calculations.length,
    totalMeasurements: measurements.length,
  }

  const dataStr = JSON.stringify(historyData, null, 2)
  const dataBlob = new Blob([dataStr], { type: "application/json" })

  const link = document.createElement("a")
  link.href = URL.createObjectURL(dataBlob)
  link.download = `agri_history_${currentUser.firstName}_${new Date().toISOString().split("T")[0]}.json`
  link.click()

  addActivity("Exported complete history")
}

// Initialize application
document.addEventListener("DOMContentLoaded", () => {
  // Check if user is already logged in
  const savedUser = localStorage.getItem("currentUser")
  if (savedUser) {
    currentUser = JSON.parse(savedUser)
    showDashboard()
  } else {
    showLanding()
  }

  // Load profile data if user is logged in
  if (currentUser) {
    loadUserProfile()
    loadActivityHistory()
    updateMeasurementHistory()
  }

  // Set up form event listeners
  const loginForm = document.getElementById("loginForm")
  if (loginForm) {
    loginForm.addEventListener("submit", handleLogin)
  }

  const signupForm = document.getElementById("signupForm")
  if (signupForm) {
    signupForm.addEventListener("submit", handleSignup)
  }

  const fertilizerForm = document.getElementById("fertilizerForm")
  if (fertilizerForm) {
    fertilizerForm.addEventListener("submit", handleFertilizerCalculation)
  }

  const personalInfoForm = document.getElementById("personalInfoForm")
  if (personalInfoForm) {
    personalInfoForm.addEventListener("submit", handlePersonalInfoUpdate)
  }

  const farmingDetailsForm = document.getElementById("farmingDetailsForm")
  if (farmingDetailsForm) {
    farmingDetailsForm.addEventListener("submit", handleFarmingDetailsUpdate)
  }

  const preferencesForm = document.getElementById("preferencesForm")
  if (preferencesForm) {
    preferencesForm.addEventListener("submit", handlePreferencesUpdate)
  }

  const passwordChangeForm = document.getElementById("passwordChangeForm")
  if (passwordChangeForm) {
    passwordChangeForm.addEventListener("submit", handlePasswordChange)
  }

  console.log("AgriYield Pro initialized successfully")
})

// Global error handler
window.addEventListener("error", (event) => {
  console.error("Application error:", event.error)
  // Don't show error alerts to users in production
})

// Service worker registration for offline functionality (optional)
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/sw.js")
      .then((registration) => {
        console.log("ServiceWorker registration successful")
      })
      .catch((error) => {
        console.log("ServiceWorker registration failed")
      })
  })
}

// Crop Rotation Planner Data and Functions
const rotationData = {
  cropCategories: {
    legumes: ["beans", "cowpea", "groundnut", "soybean"],
    cereals: ["maize", "rice", "millet", "sorghum"],
    roots: ["yam", "cassava", "sweet_potato"],
    vegetables: ["tomato", "pepper", "okra", "cucumber"],
    perennials: ["cocoa", "palm", "plantain"],
  },

  rotationRules: {
    // Good crop sequences
    goodSequences: {
      legumes: ["cereals", "roots", "vegetables"],
      cereals: ["legumes", "roots"],
      roots: ["legumes", "cereals"],
      vegetables: ["legumes", "cereals"],
    },

    // Crops to avoid following each other
    avoidSequences: {
      cereals: ["cereals"],
      roots: ["roots"],
      vegetables: ["vegetables"],
    },
  },

  cropBenefits: {
    beans: { nitrogen: "high", soilHealth: "excellent", pestBreak: "good" },
    maize: { nitrogen: "consumer", soilHealth: "moderate", pestBreak: "poor" },
    rice: { nitrogen: "consumer", soilHealth: "good", pestBreak: "moderate" },
    yam: { nitrogen: "consumer", soilHealth: "good", pestBreak: "moderate" },
    cassava: { nitrogen: "low", soilHealth: "moderate", pestBreak: "good" },
    tomato: { nitrogen: "consumer", soilHealth: "moderate", pestBreak: "poor" },
    pepper: { nitrogen: "consumer", soilHealth: "moderate", pestBreak: "poor" },
  },
}

// Field management
const userFields = JSON.parse(localStorage.getItem("userFields")) || {}
const rotationPlans = JSON.parse(localStorage.getItem("rotationPlans")) || {}

// Field form handler
document.addEventListener("DOMContentLoaded", () => {
  const fieldForm = document.getElementById("fieldForm")
  if (fieldForm) {
    fieldForm.addEventListener("submit", handleFieldSubmission)
  }
})

function handleFieldSubmission(event) {
  event.preventDefault()

  const fieldName = document.getElementById("fieldName").value
  const fieldSize = Number.parseFloat(document.getElementById("fieldSize").value)
  const fieldSizeUnit = document.getElementById("fieldSizeUnit").value
  const soilType = document.getElementById("soilType").value
  const currentCrop = document.getElementById("currentCrop").value

  if (!fieldName || !fieldSize || !soilType) {
    alert("Please fill in all required fields")
    return
  }

  addField(fieldName, fieldSize, fieldSizeUnit, soilType, currentCrop)

  // Reset form
  document.getElementById("fieldForm").reset()
}

function addField(name, size, unit, soilType, currentCrop) {
  if (!currentUser) {
    alert("Please log in to add fields")
    return
  }

  if (!userFields[currentUser.id]) {
    userFields[currentUser.id] = []
  }

  const field = {
    id: Date.now(),
    name: name,
    size: size,
    unit: unit,
    soilType: soilType,
    currentCrop: currentCrop || "none",
    status: "active",
    createdAt: new Date().toISOString(),
  }

  userFields[currentUser.id].push(field)
  localStorage.setItem("userFields", JSON.stringify(userFields))

  updateFieldsList()
  updateFieldSelector()
  addActivity(`Added new field: ${name} (${size} ${unit})`)
}

function updateFieldsList() {
  const fieldsList = document.getElementById("fieldsList")
  if (!fieldsList || !currentUser) return

  const fields = userFields[currentUser.id] || []

  if (fields.length === 0) {
    fieldsList.innerHTML = '<p class="no-fields">No fields added yet. Add your first field above.</p>'
    return
  }

  fieldsList.innerHTML = fields
    .map(
      (field) => `
    <div class="field-card" data-field-id="${field.id}">
      <div class="field-header">
        <div class="field-name">${field.name}</div>
        <div class="field-actions">
          <button class="btn-small btn-success" onclick="selectFieldForRotation('${field.id}')">
            <i class="fas fa-sync-alt"></i>
          </button>
          <button class="btn-small btn-danger" onclick="removeField('${field.id}')">
            <i class="fas fa-trash"></i>
          </button>
        </div>
      </div>
      <div class="field-info">
        <div class="field-info-item">
          <div class="field-info-label">Size</div>
          <div class="field-info-value">${field.size} ${field.unit}</div>
        </div>
        <div class="field-info-item">
          <div class="field-info-label">Soil Type</div>
          <div class="field-info-value">${field.soilType}</div>
        </div>
        <div class="field-info-item">
          <div class="field-info-label">Current Crop</div>
          <div class="field-info-value">${field.currentCrop === "none" ? "Fallow" : field.currentCrop}</div>
        </div>
        <div class="field-info-item">
          <div class="field-info-label">Status</div>
          <div class="field-status ${field.status}">${field.status}</div>
        </div>
      </div>
    </div>
  `,
    )
    .join("")
}

function updateFieldSelector() {
  const fieldSelector = document.getElementById("selectedField")
  if (!fieldSelector || !currentUser) return

  const fields = userFields[currentUser.id] || []

  fieldSelector.innerHTML =
    '<option value="">Choose a field</option>' +
    fields.map((field) => `<option value="${field.id}">${field.name}</option>`).join("")
}

function selectFieldForRotation(fieldId) {
  const fieldSelector = document.getElementById("selectedField")
  if (fieldSelector) {
    fieldSelector.value = fieldId
  }

  // Highlight selected field
  document.querySelectorAll(".field-card").forEach((card) => {
    card.classList.remove("selected")
  })
  document.querySelector(`[data-field-id="${fieldId}"]`).classList.add("selected")
}

function removeField(fieldId) {
  if (!confirm("Are you sure you want to remove this field?")) return

  if (!currentUser) return

  userFields[currentUser.id] = userFields[currentUser.id].filter((field) => field.id !== Number.parseInt(fieldId))
  localStorage.setItem("userFields", JSON.stringify(userFields))

  updateFieldsList()
  updateFieldSelector()
  addActivity("Removed a field from rotation planner")
}

function generateRotationPlan() {
  const selectedFieldId = document.getElementById("selectedField").value
  const rotationYears = Number.parseInt(document.getElementById("rotationYears").value)

  if (!selectedFieldId) {
    alert("Please select a field first")
    return
  }

  if (!currentUser) return

  const field = userFields[currentUser.id].find((f) => f.id === Number.parseInt(selectedFieldId))
  if (!field) return

  const plan = createRotationPlan(field, rotationYears)
  displayRotationPlan(plan, field)
  generateRecommendations(field, plan)

  // Save plan
  if (!rotationPlans[currentUser.id]) {
    rotationPlans[currentUser.id] = {}
  }
  rotationPlans[currentUser.id][selectedFieldId] = plan
  localStorage.setItem("rotationPlans", JSON.stringify(rotationPlans))

  addActivity(`Generated ${rotationYears}-year rotation plan for ${field.name}`)
}

function createRotationPlan(field, years) {
  const currentYear = new Date().getFullYear()
  const plan = []

  // Get crop category for current crop
  let lastCropCategory = getCropCategory(field.currentCrop)
  let lastCrop = field.currentCrop

  for (let year = 0; year < years; year++) {
    const yearPlan = {
      year: currentYear + year,
      seasons: [],
    }

    // Nigerian farming seasons: Wet season (April-October), Dry season (November-March)
    const seasons = [
      { name: "Wet Season", months: "Apr - Oct" },
      { name: "Dry Season", months: "Nov - Mar" },
    ]

    seasons.forEach((season, seasonIndex) => {
      let recommendedCrop

      if (year === 0 && seasonIndex === 0 && field.currentCrop !== "none") {
        // First season, keep current crop if it exists
        recommendedCrop = field.currentCrop
      } else {
        // Get next best crop based on rotation rules
        recommendedCrop = getNextBestCrop(lastCropCategory, field.soilType, season.name)
        lastCropCategory = getCropCategory(recommendedCrop)
      }

      yearPlan.seasons.push({
        name: season.name,
        months: season.months,
        crop: recommendedCrop,
        icon: getCropIcon(recommendedCrop),
      })

      lastCrop = recommendedCrop
    })

    plan.push(yearPlan)
  }

  return plan
}

function getCropCategory(crop) {
  for (const [category, crops] of Object.entries(rotationData.cropCategories)) {
    if (crops.includes(crop)) {
      return category
    }
  }
  return "other"
}

function getNextBestCrop(lastCategory, soilType, season) {
  const goodNext = rotationData.rotationRules.goodSequences[lastCategory] || []

  // Season-specific recommendations
  const seasonCrops = {
    "Wet Season": ["maize", "rice", "yam", "beans", "tomato", "pepper"],
    "Dry Season": ["beans", "millet", "sorghum", "cucumber", "okra"],
  }

  // Soil-specific preferences
  const soilPreferences = {
    sandy: ["millet", "sorghum", "beans", "cucumber"],
    clay: ["rice", "yam", "maize"],
    loamy: ["maize", "tomato", "pepper", "beans"],
    laterite: ["cassava", "yam", "beans"],
  }

  // Find crops that match season, soil, and rotation rules
  const availableCrops = seasonCrops[season] || seasonCrops["Wet Season"]
  const soilSuitableCrops = soilPreferences[soilType] || availableCrops

  // Filter by rotation rules
  const suitableCrops = availableCrops.filter((crop) => {
    const cropCategory = getCropCategory(crop)
    return goodNext.includes(cropCategory) && soilSuitableCrops.includes(crop)
  })

  // Return random suitable crop or fallback
  return suitableCrops.length > 0
    ? suitableCrops[Math.floor(Math.random() * suitableCrops.length)]
    : availableCrops[Math.floor(Math.random() * availableCrops.length)]
}

function getCropIcon(crop) {
  const icons = {
    maize: "🌽",
    rice: "🌾",
    beans: "🫘",
    yam: "🍠",
    cassava: "🥔",
    tomato: "🍅",
    pepper: "🌶️",
    okra: "🥒",
    cucumber: "🥒",
    millet: "🌾",
    sorghum: "🌾",
    plantain: "🍌",
    cocoa: "🍫",
    palm: "🌴",
    none: "🌱",
  }
  return icons[crop] || "🌱"
}

function displayRotationPlan(plan, field) {
  const timeline = document.getElementById("rotationTimeline")
  if (!timeline) return

  timeline.innerHTML = plan
    .map(
      (yearPlan) => `
    <div class="timeline-year">
      <div class="timeline-header">
        <div class="year-label">Year ${yearPlan.year}</div>
        <div class="field-info">Field: ${field.name} (${field.size} ${field.unit})</div>
      </div>
      <div class="season-timeline">
        ${yearPlan.seasons
          .map(
            (season) => `
          <div class="season-block">
            <div class="crop-icon">${season.icon}</div>
            <div class="season-name">${season.name}</div>
            <div class="season-crop">${season.crop}</div>
            <div style="font-size: 0.8rem; margin-top: 5px;">${season.months}</div>
          </div>
        `,
          )
          .join("")}
      </div>
    </div>
  `,
    )
    .join("")
}

function generateRecommendations(field, plan) {
  const container = document.getElementById("recommendationsContainer")
  if (!container) return

  const recommendations = []

  // Analyze the rotation plan
  const crops = plan.flatMap((year) => year.seasons.map((season) => season.crop))
  const uniqueCrops = [...new Set(crops)]

  // Check for legumes
  const hasLegumes = uniqueCrops.some((crop) => rotationData.cropCategories.legumes.includes(crop))
  if (hasLegumes) {
    recommendations.push({
      icon: "leaf",
      title: "Nitrogen Fixation Benefit",
      content: `Your rotation includes legumes (${uniqueCrops.filter((crop) => rotationData.cropCategories.legumes.includes(crop)).join(", ")}), which will naturally fix nitrogen in the soil, reducing fertilizer needs for subsequent crops.`,
    })
  }

  // Soil health recommendation
  recommendations.push({
    icon: "seedling",
    title: "Soil Health Improvement",
    content: `This rotation plan alternates between different crop families, which helps break pest cycles and maintains soil structure. The diversity will improve organic matter content over time.`,
  })

  // Pest management
  const diverseCrops = uniqueCrops.length >= 3
  if (diverseCrops) {
    recommendations.push({
      icon: "shield-alt",
      title: "Natural Pest Management",
      content: `With ${uniqueCrops.length} different crops in rotation, you'll significantly reduce pest and disease pressure compared to monocropping. This natural approach reduces pesticide dependency.`,
    })
  }

  // Economic benefits
  recommendations.push({
    icon: "chart-line",
    title: "Economic Optimization",
    content: `This rotation balances high-value crops with soil-building crops, optimizing both immediate income and long-term soil productivity. Consider market timing for maximum profitability.`,
  })

  container.innerHTML = recommendations
    .map(
      (rec) => `
    <div class="recommendation-card">
      <div class="recommendation-header">
        <div class="recommendation-icon">
          <i class="fas fa-${rec.icon}"></i>
        </div>
        <div class="recommendation-title">${rec.title}</div>
      </div>
      <div class="recommendation-content">${rec.content}</div>
    </div>
  `,
    )
    .join("")
}

// Module navigation function
function showModule(moduleName) {
  // Hide all pages and modules
  document.querySelectorAll(".page, .module-page").forEach((page) => {
    page.classList.remove("active")
  })

  // Show selected module
  const moduleMap = {
    fertilizer: "fertilizerModule",
    gps: "gpsModule",
    news: "newsModule",
    bookkeeping: "bookkeepingModule",
    profile: "profileModule",
    history: "historyModule",
    rotation: "rotationModule",
  }

  const moduleId = moduleMap[moduleName]
  if (moduleId) {
    document.getElementById(moduleId).classList.add("active")

    // Initialize module-specific data
    if (moduleName === "rotation") {
      updateFieldsList()
      updateFieldSelector()
    }
  }
}

// Initialize rotation planner when page loads
document.addEventListener("DOMContentLoaded", () => {
  // Check if we're on the rotation module and user is logged in
  setTimeout(() => {
    if (currentUser) {
      updateFieldsList()
      updateFieldSelector()
    }
  }, 100)
})
