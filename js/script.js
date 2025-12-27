class Session {
  constructor(coords, distance, duration) {
    this.coords = coords;
    this.distance = distance;
    this.duration = duration;
    this.id = Date.now().toString().slice(-10);
    this.date = new Date();
  }
}

class RunSession extends Session {
  type = 'run';

  constructor(coords, distance, duration, cadence) {
    super(coords, distance, duration);
    this.cadence = cadence;
    this.calcPace();
  }

  calcPace() {
    this.pace = this.duration / this.distance;
  }
}

class BikeSession extends Session {
  type = 'bike';

  constructor(coords, distance, duration, elevation) {
    super(coords, distance, duration);
    this.elevation = elevation;
    this.calcSpeed();
  }

  calcSpeed() {
    this.speed = this.distance / (this.duration / 60);
  }
}

class ActivityManager {
  map;
  mapEvent;
  activities = [];

  constructor() {
    this._getPosition();

    document.querySelector('.form').addEventListener(
      'submit',
      this._newActivity.bind(this)
    );

    document.querySelector('.form__input--type').addEventListener(
      'change',
      this._toggleElevationField
    );

    this._getLocalStorage();
  }

  _getPosition() {
    if (navigator.geolocation)
      navigator.geolocation.getCurrentPosition(
        this._loadMap.bind(this),
        function () {
          alert('Impossible de récupérer la position');
        }
      );
  }

  _loadMap(position) {
    const { latitude, longitude } = position.coords;

    this.map = L.map('map').setView([latitude, longitude], 13);

    L.tileLayer(
      'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
    ).addTo(this.map);

    this.map.on('click', this._showForm.bind(this));

    this.activities.forEach(act => {
      this._renderMarker(act);
    });
  }

  _showForm(mapE) {
    this.mapEvent = mapE;
    document.querySelector('.form').classList.remove('hidden');
  }

  _toggleElevationField() {
    document
      .querySelector('.form__input--cadence')
      .classList.toggle('hidden');
    document
      .querySelector('.form__input--elevation')
      .classList.toggle('hidden');
  }

  _newActivity(e) {
    e.preventDefault();

    const type = document.querySelector('.form__input--type').value;
    const distance = +document.querySelector('.form__input--distance').value;
    const duration = +document.querySelector('.form__input--duration').value;
    const { lat, lng } = this.mapEvent.latlng;

    let activity;

    if (type === 'run') {
      const cadence = +document.querySelector('.form__input--cadence').value;
      if (distance <= 0 || duration <= 0 || cadence <= 0) return;
      activity = new RunSession([lat, lng], distance, duration, cadence);
    }

    if (type === 'bike') {
      const elevation = +document.querySelector('.form__input--elevation').value;
      if (distance <= 0 || duration <= 0) return;
      activity = new BikeSession([lat, lng], distance, duration, elevation);
    }

    this.activities.push(activity);

    this._renderMarker(activity);
    this._renderActivity(activity);

    document.querySelector('.form').classList.add('hidden');
    document.querySelector('.form').reset();

    this._setLocalStorage();
  }

  _renderMarker(activity) {
    L.marker(activity.coords)
      .addTo(this.map)
      .bindPopup(
        L.popup({
          autoClose: false,
          closeOnClick: false,
        })
      )
      .setPopupContent(
        `${activity.type === 'run' ? '🏃‍♂️' : '🚴‍♀️'} ${activity.type}`
      )
      .openPopup();
  }

  _renderActivity(activity) {
    const html = `
      <li class="activity ${activity.type}">
        ${activity.type === 'run' ? '🏃‍♂️' : '🚴‍♀️'}
        ${activity.distance} km, ${activity.duration} min
      </li>
    `;
    document
      .querySelector('.activities')
      .insertAdjacentHTML('beforeend', html);
  }

  _setLocalStorage() {
    localStorage.setItem('activities', JSON.stringify(this.activities));
  }

  _getLocalStorage() {
    const data = JSON.parse(localStorage.getItem('activities'));
    if (!data) return;

    this.activities = data;
    this.activities.forEach(act => {
      this._renderActivity(act);
    });
  }
}

const app = new ActivityManager();
