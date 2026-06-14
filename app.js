const cityInput = document.querySelector(".city-input");
const searchBtn = document.querySelector(".search-btn");
const NotFoundSection = document.querySelector(".city-not-found");
const searchCitySection = document.querySelector(".search-city");

const windText = document.querySelector(".wind-value")
const humidityTxt = document.querySelector(".humidity-value")
const placeText = document.querySelector(".country-txt")
const temperatureTxt = document.querySelector(".temp-txt")
const dateTxt = document.querySelector('.date-txt');

const weatherSummaryImg = document.querySelector(".weather-summary-img")

const weatherType = document.querySelector(".weather-type")

const forecastItemDate = document.querySelector(".forecast-item-date");
const forecastItemImg = document.querySelector(".forecast-item-img")
const forecastItemTemp = document.querySelector(".forecast-item-temp")
const forecastContainer = document.querySelector(".forecast-items-container")

const weatherInfoSection = document.querySelector(".weather-info");

const api_key = "42260e041a051424863f1c1d714c0bff";

searchBtn.addEventListener("click", async (e) => {
  if (!cityInput.value.trim()) return;

  await updateWeatherInfo(cityInput.value);
  cityInput.value = "";
  cityInput.blur();
});

cityInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && cityInput.value.trim()) {
    updateWeatherInfo(cityInput.value);
    cityInput.value = "";
    cityInput.blur();
  }
});

async function getWeatherData(endpoint, city) {
  try {
    const api_url = `https://api.openweathermap.org/data/2.5/${endpoint}?q=${city}&appid=${api_key}&units=metric`;

    const apiResponse = await fetch(api_url);
    const data = await apiResponse.json();
    return data;
  } catch (err) {
    console.log("Error in fetching weather api : ", err);
  }
}

function getWeatherIcon(id){
    if(id<=232) return "thunderstorm.svg";
    if(id<=321) return "drizzle.svg";
    if(id<=531) return "rain.svg"
    if(id<=622) return "snow.svg"
    if(id<=781) return "atmosphere.svg"
    if(id===800) return "clear.svg"
    if(id<=804) return "clouds.svg"
}

function getCurrentDate(){
    const today = new Date();
    const options  ={
        weekday:"short",
        day:"2-digit",
        month:"short"
    }
    return today.toLocaleDateString("en-GB",options)
}

async function updateWeatherInfo(city) {
  const weatherData = await getWeatherData("weather", city);
  if (weatherData.cod !== 200) {
    showSection(NotFoundSection);
    return;
  }
  console.log(weatherData);

  const {
    name: place,
    main: { temp, humidity },
    weather: [{ id, main }],
    wind: { speed },
  } = weatherData;

  placeText.textContent = place;
  humidityTxt.textContent = `${humidity}%`;
  windText.textContent = `${speed} M/s`;
  weatherType.textContent = main
  temperatureTxt.textContent = `${Math.round(temp)} °C`;
  weatherSummaryImg.src = `./assets/weather/${getWeatherIcon(id)}`
  dateTxt.textContent = getCurrentDate()

  await getForecastInfo(place)
  showSection(weatherInfoSection)

}

async function getForecastInfo(place){
  const forecastData = await getWeatherData("forecast",place)
//   console.log(forecastData?.list)

  const timetaken = "12:00:00";
  const todayDate = new Date().toISOString().split("T")[0];

  forecastData?.list.forEach((forecastWeather)=>{
    if(forecastWeather.dt_txt.includes(timetaken) && !forecastWeather.dt_txt.includes(todayDate)){
        console.log(forecastWeather)
        updateForecastItems(forecastWeather)
    }
  })
}

function updateForecastItems(forecastWeather){
  
  const {dt_txt,main:{temp},weather:[{id}]}  = forecastWeather;
  
    const safe_txt = dt_txt.replace(" ","T")
   const date = new Date(safe_txt);
   const formattedDate = date.toLocaleDateString("en-GB",{
     day:"2-digit",
     month:"short"
   })
   
   const foreCastItem = `
        <div class="forecast-item">
              <h5 class="forecast-item-date regular-txt">
              ${formattedDate}
              </h5>
              <img
                src="assets/weather/${getWeatherIcon(id)}"
                alt=""
                class="forecast-item-img"
              />
              <h5 class="forecast-item-temp">
              ${Math.round(temp)} °C</h5>
        </div>
   `
   forecastContainer.insertAdjacentHTML("beforeend",foreCastItem)

}

function showSection(section) {
  [weatherInfoSection, searchCitySection, NotFoundSection].forEach(
    (section) => (section.style.display = "none"),
  );

  section.style.display = "flex";
}
