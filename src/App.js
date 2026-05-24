import React, { Component } from 'react';
import Particles from 'react-particles-js';
import Navigation from './components/Navigation/Navigation';
import Logo from './components/Logo/Logo';
import Rank from './components/Rank/Rank';
import ImageLinkForm from './components/ImageLinkForm/ImageLinkForm';
import FaceDetection from './components/FaceDetection/FaceDetection';
import SignIn from './components/SignIn/SignIn';
import Register from './components/Register/Register';
import { API_URL } from './config';
import { detectFaceInImage } from './utils/faceDetection';
import './App.css';

const particlesOptions = {
  "particles": {
    "number": {
      "value": 6,
      "density": {
        "enable": true,
        "value_area": 800
      }
    },
    "color": {
      "value": "#1b1e34"
    },
    "shape": {
      "type": "polygon",
      "stroke": {
        "width": 0,
        "color": "#000"
      },
      "polygon": {
        "nb_sides": 6
      },
      "image": {
        "src": "img/github.svg",
        "width": 100,
        "height": 100
      }
    },
    "opacity": {
      "value": 0.3,
      "random": true,
      "anim": {
        "enable": false,
        "speed": 1,
        "opacity_min": 0.1,
        "sync": false
      }
    },
    "size": {
      "value": 160,
      "random": false,
      "anim": {
        "enable": true,
        "speed": 10,
        "size_min": 40,
        "sync": false
      }
    },
    "line_linked": {
      "enable": false,
      "distance": 200,
      "color": "#ffffff",
      "opacity": 1,
      "width": 2
    },
    "move": {
      "enable": true,
      "speed": 8,
      "direction": "none",
      "random": false,
      "straight": false,
      "out_mode": "out",
      "bounce": false,
      "attract": {
        "enable": false,
        "rotateX": 600,
        "rotateY": 1200
      }
    }
  },
  "interactivity": {
    "detect_on": "canvas",
    "events": {
      "onhover": {
        "enable": false,
        "mode": "grab"
      },
      "onclick": {
        "enable": false,
        "mode": "push"
      },
      "resize": true
    },
    "modes": {
      "grab": {
        "distance": 400,
        "line_linked": {
          "opacity": 1
        }
      },
      "bubble": {
        "distance": 400,
        "size": 40,
        "duration": 2,
        "opacity": 8,
        "speed": 3
      },
      "repulse": {
        "distance": 200,
        "duration": 0.4
      },
      "push": {
        "particles_nb": 4
      },
      "remove": {
        "particles_nb": 2
      }
    }
  },
  "retina_detect": true
}

const initalState = {
	input: '',
  imageUrl: '',
  box: {},
  route: 'signin',
  isSignedIn: false,
  user: {
    id: '',
    name: '',
    email: '',
    entries: 0,
    joined: '',
  }
}

class App extends Component {
  
  constructor() {
      super();
      this.state = initalState;
  }

  loadUser = (data) => {
    this.setState({
      user: {
        id: data.id,
        name: data.name,
        email: data.email,
        entries: data.entries,
        joined: data.joined,
      }
    })
  }

  displayFaceBox = (box) => {
    this.setState({ box });
  }

  onInputChange = (event) => {
    this.setState({input: event.target.value})
  }

  onButtonClick = async () => {
    const imageUrl = this.state.input.trim();
    if (!imageUrl) {
      return;
    }

    this.setState({ imageUrl, box: {} });

    try {
      const box = await detectFaceInImage(imageUrl);
      if (!box) {
        alert('No face detected in this image.');
        return;
      }

      this.displayFaceBox(box);

      fetch(`${API_URL}/image`, {
        method: 'put',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: this.state.user.id }),
      })
        .then((response) => response.json())
        .then((count) => {
          this.setState((prevState) => ({
            user: { ...prevState.user, entries: count },
          }));
        })
        .catch(console.log);
    } catch (error) {
      alert(error.message || 'Unable to detect face');
    }
  }

  onRouteChange = (route) => {
    if (route === 'signin') {
      this.setState(initalState)
    } else if (route === 'signedin') {
      this.setState({isSignedIn: true})
    }
    this.setState({route: route})
  }

  render() {
    const  { isSignedIn, imageUrl, route, box } = this.state;
    return (
      <div className="App">
       <Particles className = 'particles'
          params={particlesOptions}
       />
        <Navigation isSignedIn = {isSignedIn} onRouteChange = {this.onRouteChange} />
        { route === 'signedin' 
        ? <div>
            <Logo />
            <Rank name={this.state.user.name} entries={this.state.user.entries} />
            <ImageLinkForm onInputChange = {this.onInputChange} onButtonClick = {this.onButtonClick} />
            <FaceDetection imageUrl = {imageUrl} box = {box}/>
          </div>
        :(
          route === 'signin' 
          ? <SignIn loadUser={this.loadUser} onRouteChange = {this.onRouteChange} />
          : <Register onRouteChange = {this.onRouteChange} loadUser = {this.loadUser} />
        )
        
         
        }
      </div>
    );
  }
}

export default App;