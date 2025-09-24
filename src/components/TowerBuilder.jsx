import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import trophy from '../assets/trophy.png'

const StackTowerGame = () => {
  const gameRef = useRef(null);
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [gameState, setGameState] = useState('ready');
  const [showInstructions, setShowInstructions] = useState(true);
  const [powerUpActive, setPowerUpActive] = useState(false);
  const [powerUpType, setPowerUpType] = useState('');
  //const [lives, setLives] = useState(3);
  const [timeBonus, setTimeBonus] = useState(0);
  
  const gameInstanceRef = useRef(null);

  useEffect(() => {
    if (gameRef.current) {
      gameInstanceRef.current = new Game(
        gameRef.current, 
        setScore, 
        setLevel, 
        setCombo,
        setMaxCombo,
        setGameState, 
        setShowInstructions,
        setPowerUpActive,
        setPowerUpType,
       // setLives,
        setTimeBonus
      );
    }
    
    return () => {
      if (gameInstanceRef.current) {
        gameInstanceRef.current.destroy();
      }
    };
  }, []);

  const handleAction = () => {
    if (gameInstanceRef.current) {
      gameInstanceRef.current.onAction();
    }
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.keyCode === 32 ) { 
        e.preventDefault();
        handleAction();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
  const handleTouch = (e) => {
    e.preventDefault(); // optional, prevents default scrolling behavior
    handleAction();
  };

  // Add touch listener to the whole document
  document.addEventListener('touchstart', handleTouch);

  return () => {
    document.removeEventListener('touchstart', handleTouch);
  };
}, []);


  const getPowerUpColor = () => {
    switch(powerUpType) {
      case 'slowmo': return 'text-blue-400';
      case 'precision': return 'text-green-400';
      case 'shield': return 'text-yellow-400';
      case 'double': return 'text-purple-400';
      default: return 'text-gray-400';
    }
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 font-mono text-white">
      <div ref={gameRef} className="absolute inset-0" />

      {/* HUD */}
      <div className="absolute top-5 left-5 space-y-3 z-10">
        <div className="bg-black bg-opacity-50 p-4 rounded-lg backdrop-blur-sm">
          <div className="text-2xl font-bold text-cyan-400">Score: {score}</div>
          <div className="text-lg text-green-400">Level: {level}</div>
         {/* <div className="text-lg text-orange-400">Lives: {"❤️".repeat(lives)}</div> */}
          {combo > 0 && (
            <div className="text-lg text-yellow-400 animate-pulse">
              Combo: {combo}x {combo >= 5 && "🔥"}
            </div>
          )}
          {maxCombo > 0 && (
            <div className="text-sm text-gray-300">Best Combo: {maxCombo}x</div>
          )}
          {timeBonus > 0 && (
            <div className="text-sm text-blue-400 animate-bounce">
              Speed Bonus: +{timeBonus}
            </div>
          )}
        </div>
        
        {/* Power-up indicator */}
        {powerUpActive && (
          <div className={`bg-black bg-opacity-70 p-3 rounded-lg backdrop-blur-sm ${getPowerUpColor()} animate-pulse`}>
            <div className="font-bold">⚡ Power-up Active!</div>
            <div className="text-sm capitalize">{powerUpType}</div>
          </div>
        )}
      </div>

      {/* Combo multiplier effect */}
      {combo >= 3 && (
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-none z-20">
          <div className="text-6xl font-bold text-yellow-400 animate-bounce">
            {combo}x COMBO!
          </div>
        </div>
      )}

      {/* Instructions */}
      {gameState === 'playing' && showInstructions && (
        <div className="absolute top-32 w-full text-center text-cyan-300 transition-opacity duration-500 text-lg">
          🎯 Click or press SPACE to place the block perfectly!
        </div>
      )}

      {/* Start Screen */}
      {gameState === 'ready' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black bg-opacity-60">
          <div className="text-center mb-8">
            <h1 className="text-6xl font-bold text-cyan-400 mb-4 animate-pulse">STACK TOWER</h1>
            <p className="text-xl text-gray-300 mb-6">Build the highest tower with precision!</p>
            <div className="text-lg text-gray-400 space-y-2">
              <div>🎯 Perfect placements give bonuses</div>
              <div>⚡ Collect power-ups for advantages</div>
              <div>🔥 Build combos for mega scores</div>
            </div>
          </div>
          <button
            onClick={handleAction}
            className="bg-gradient-to-r from-cyan-500 to-blue-600 px-12 py-6 text-2xl font-bold rounded-lg hover:from-cyan-400 hover:to-blue-500 transform hover:scale-105 transition-all duration-300 shadow-lg shadow-cyan-500/25"
          >
            🚀 START GAME
          </button>
        </div>
      )}

      {/* Game Over Screen */}
      {gameState === 'ended' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black bg-opacity-80 suse-mono">
          <div className="text-center bg-gray-800 p-8 rounded-xl border border-gray-600">
            <h2 className="text-5xl font-bold text-red-400 mb-4">GAME OVER</h2>
            <div className="space-y-3 text-xl">
              <div className="text-cyan-400">Final Score: <span className="font-bold">{score}</span></div>
              <div className="text-green-400">Highest Level: <span className="font-bold">{level}</span></div>
              <div className="text-yellow-400">Best Combo: <span className="font-bold">{maxCombo}x</span></div>
            </div>
            <div className="mt-6">
              <div className="text-gray-300 mb-4 flex items-center gap-2">
  {score > 50 && <img src={trophy} alt="trophy" className="w-20 h-20" />}
  {score > 50
    ? "Master Builder!"
    : score > 25
    ? "🥈 Great Job!"
    : score > 10
    ? "🥉 Not bad!"
    : "Keep practicing!"}
</div>

              <button
                onClick={handleAction}
                className="bg-gradient-to-r from-green-500 to-emerald-600 px-8 py-4 text-xl font-bold rounded-lg hover:from-green-400 hover:to-emerald-500 transform hover:scale-105 transition-all duration-300"
              >
                🔄 PLAY AGAIN
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Particle effects overlay */}
      <div id="particles" className="absolute inset-0 pointer-events-none z-10"></div>
    </div>
  );
};

// Enhanced Block class with physics and effects
class Block {
  static STATES = { ACTIVE: 'active', STOPPED: 'stopped', MISSED: 'missed' };
  static MOVE_AMOUNT = 12;

  constructor(targetBlock, level = 1, powerUps = {}) {
    this.targetBlock = targetBlock;
    this.index = targetBlock ? targetBlock.index + 1 : 1;
    this.level = level;
    this.powerUps = powerUps;
    this.workingPlane = this.index % 2 ? 'x' : 'z';
    this.workingDimension = this.index % 2 ? 'width' : 'depth';

    this.dimension = {
      width: targetBlock ? targetBlock.dimension.width : 10,
      height: 2 + (level * 0.1), // Slightly taller blocks at higher levels
      depth: targetBlock ? targetBlock.dimension.depth : 10
    };

    this.position = {
      x: targetBlock ? targetBlock.position.x : 0,
      y: this.dimension.height * this.index,
      z: targetBlock ? targetBlock.position.z : 0
    };

    // Enhanced color system with gradients
    this.setBlockColor();

    this.state = this.index > 1 ? Block.STATES.ACTIVE : Block.STATES.STOPPED;
    
    // Dynamic speed based on level and power-ups
    let baseSpeed = -0.1 - (this.index * 0.005) - level * 0.02;
    if (powerUps.slowmo) baseSpeed *= 0.5;
    this.speed = Math.max(baseSpeed, -6);
    this.direction = this.speed;

    // Physics properties
    this.velocity = new THREE.Vector3(0, 0, 0);
    this.angularVelocity = new THREE.Vector3(0, 0, 0);
    this.bounceCount = 0;

    this.createMesh();
   // this.addGlowEffect();

    if (this.state === Block.STATES.ACTIVE) {
      this.position[this.workingPlane] = Math.random() > 0.5 ? -Block.MOVE_AMOUNT : Block.MOVE_AMOUNT;
    }
  }

  setBlockColor() {
    const colorPalettes = [
      [0xff6b6b, 0x4ecdc4, 0x45b7d1, 0xf9ca24, 0xf0932b], // Vibrant
      [0x6c5ce7, 0xa29bfe, 0xfd79a8, 0xfdcb6e, 0x00b894], // Pastel
      [0xe17055, 0x00cec9, 0x55a3ff, 0xffeaa7, 0xdda0dd], // Warm
    ];
    
    const palette = colorPalettes[Math.floor(this.index / 10) % colorPalettes.length];
    const baseColor = palette[this.index % palette.length];
    
    // Add some randomness and brightness
    const color = new THREE.Color(baseColor);
    color.offsetHSL(0, 0, Math.random() * 0.2 - 0.1);
    this.color = color;
  }

  createMesh() {
    const geometry = new THREE.BoxGeometry(this.dimension.width, this.dimension.height, this.dimension.depth);
    geometry.applyMatrix4(new THREE.Matrix4().makeTranslation(
      this.dimension.width / 2,
      this.dimension.height / 2,
      this.dimension.depth / 2
    ));

    // Enhanced material with better shading
    this.material = new THREE.MeshLambertMaterial({ 
      color: this.color,
      transparent: true,
      opacity: 0.9
    });

    this.mesh = new THREE.Mesh(geometry, this.material);
    this.mesh.position.set(this.position.x, this.position.y, this.position.z);
    
    // Add subtle rotation for visual interest
    this.mesh.rotation.y = Math.random() * 0.1 - 0.05;
    
    // Cast and receive shadows
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true;
  }

  addGlowEffect() {
    // Add a subtle glow outline
    const glowGeometry = new THREE.BoxGeometry(
      this.dimension.width * 1.05, 
      this.dimension.height * 1.05, 
      this.dimension.depth * 1.05
    );
    glowGeometry.applyMatrix4(new THREE.Matrix4().makeTranslation(
      this.dimension.width / 2,
      this.dimension.height / 2,
      this.dimension.depth / 2
    ));

    const glowMaterial = new THREE.MeshBasicMaterial({
      color: this.color,
      transparent: true,
      opacity: 0.2,
      side: THREE.BackSide
    });

    this.glowMesh = new THREE.Mesh(glowGeometry, glowMaterial);
    this.glowMesh.position.copy(this.mesh.position);
    this.mesh.add(this.glowMesh);
  }

  reverseDirection() {
    this.direction = this.direction > 0 ? this.speed : Math.abs(this.speed);
  }

  place() {
    this.state = Block.STATES.STOPPED;

    const overlap = this.targetBlock.dimension[this.workingDimension] -
      Math.abs(this.position[this.workingPlane] - this.targetBlock.position[this.workingPlane]);

    let blocksToReturn = { 
      plane: this.workingPlane, 
      direction: this.direction,
      accuracy: overlap / this.targetBlock.dimension[this.workingDimension]
    };

    // Perfect placement detection (more forgiving)
    const perfectThreshold = this.powerUps.precision ? 0.5 : 0.3;
    if (this.dimension[this.workingDimension] - overlap < perfectThreshold) {
      blocksToReturn.bonus = true;
      blocksToReturn.perfect = true;
      this.position.x = this.targetBlock.position.x;
      this.position.z = this.targetBlock.position.z;
      this.dimension.width = this.targetBlock.dimension.width;
      this.dimension.depth = this.targetBlock.dimension.depth;
      
      // Add particle effect for perfect placement
      this.createPerfectPlacementEffect();
    }

    if (overlap > 0) {
      let choppedDimensions = { ...this.dimension };
      choppedDimensions[this.workingDimension] -= overlap;
      this.dimension[this.workingDimension] = overlap;

      const placedGeometry = new THREE.BoxGeometry(this.dimension.width, this.dimension.height, this.dimension.depth);
      placedGeometry.applyMatrix4(new THREE.Matrix4().makeTranslation(
        this.dimension.width / 2,
        this.dimension.height / 2,
        this.dimension.depth / 2
      ));
      const placedMesh = new THREE.Mesh(placedGeometry, this.material);
      placedMesh.castShadow = true;
      placedMesh.receiveShadow = true;

      if (!blocksToReturn.bonus) {
        const choppedGeometry = new THREE.BoxGeometry(choppedDimensions.width, choppedDimensions.height, choppedDimensions.depth);
        choppedGeometry.applyMatrix4(new THREE.Matrix4().makeTranslation(
          choppedDimensions.width / 2,
          choppedDimensions.height / 2,
          choppedDimensions.depth / 2
        ));
        const choppedMesh = new THREE.Mesh(choppedGeometry, this.material);
        choppedMesh.castShadow = true;

        let choppedPosition = { ...this.position };
        if (this.position[this.workingPlane] < this.targetBlock.position[this.workingPlane]) {
          this.position[this.workingPlane] = this.targetBlock.position[this.workingPlane];
        } else {
          choppedPosition[this.workingPlane] += overlap;
        }

        choppedMesh.position.set(choppedPosition.x, choppedPosition.y, choppedPosition.z);
        blocksToReturn.chopped = choppedMesh;
      }

      placedMesh.position.set(this.position.x, this.position.y, this.position.z);
      blocksToReturn.placed = placedMesh;
    } else {
      this.state = Block.STATES.MISSED;
    }

    return blocksToReturn;
  }

  createPerfectPlacementEffect() {
    // Create particle burst effect
    const particleCount = 20;
    const particles = new THREE.Group();
    
    for (let i = 0; i < particleCount; i++) {
      const particle = new THREE.Mesh(
        new THREE.SphereGeometry(0.1, 8, 6),
        new THREE.MeshBasicMaterial({ 
          color: new THREE.Color().setHSL(Math.random(), 1, 0.7),
          transparent: true,
          opacity: 0.8
        })
      );
      
      particle.position.set(
        this.position.x + (Math.random() - 0.5) * 5,
        this.position.y + this.dimension.height,
        this.position.z + (Math.random() - 0.5) * 5
      );
      
      particles.add(particle);
    }
    
    this.perfectEffect = particles;
  }

  tick() {
    if (this.state === Block.STATES.ACTIVE) {
      let value = this.position[this.workingPlane];
      if (value > Block.MOVE_AMOUNT || value < -Block.MOVE_AMOUNT) this.reverseDirection();
      this.position[this.workingPlane] += this.direction;
      this.mesh.position[this.workingPlane] = this.position[this.workingPlane];
      
      // Add subtle floating animation
      this.mesh.position.y = this.position.y + Math.sin(Date.now() * 0.01) * 0.2;
    }
  }
}

// Enhanced Stage class with better lighting and effects
class Stage {
  constructor(container) {
    this.container = container;
    this.renderer = new THREE.WebGLRenderer({ 
      antialias: true, 
      alpha: false,
      shadowMap: { enabled: true, type: THREE.PCFSoftShadowMap }
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setClearColor('#1a1a2e', 1);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.Fog('#1a1a2e', 50, 200);
    
    this.setupCamera();
    this.setupLighting();
    this.setupEnvironment();

    this.onResize();
    window.addEventListener('resize', () => this.onResize());
  }

  setupCamera() {
    let aspect = window.innerWidth / window.innerHeight;
    let d = 20;
    this.camera = new THREE.OrthographicCamera(-d * aspect, d * aspect, d, -d, -100, 1000);
    this.camera.position.set(2, 2, 2);
    this.camera.lookAt(new THREE.Vector3(0, 0, 0));
  }

  setupLighting() {
    // Main directional light with shadows
    this.mainLight = new THREE.DirectionalLight(0xffffff, 0.8);
    this.mainLight.position.set(10, 20, 5);
    this.mainLight.castShadow = true;
    this.mainLight.shadow.mapSize.width = 2048;
    this.mainLight.shadow.mapSize.height = 2048;
    this.mainLight.shadow.camera.near = 0.5;
    this.mainLight.shadow.camera.far = 50;
    this.scene.add(this.mainLight);

    // Ambient light for general illumination
    this.ambientLight = new THREE.AmbientLight(0x404040, 0.4);
    this.scene.add(this.ambientLight);

    // Colored rim lights for atmosphere
    const rimLight1 = new THREE.DirectionalLight(0x0099ff, 0.3);
    rimLight1.position.set(-10, 5, -10);
    this.scene.add(rimLight1);

    const rimLight2 = new THREE.DirectionalLight(0xff3366, 0.2);
    rimLight2.position.set(10, 5, 10);
    this.scene.add(rimLight2);
  }

  setupEnvironment() {
    // Add a ground plane
    const groundGeometry = new THREE.PlaneGeometry(100, 100);
    const groundMaterial = new THREE.MeshLambertMaterial({ 
      color: 0x333333,
      transparent: true,
      opacity: 0.3
    });
    this.ground = new THREE.Mesh(groundGeometry, groundMaterial);
    this.ground.rotation.x = -Math.PI / 2;
    this.ground.position.y = -1;
    this.ground.receiveShadow = true;
    this.scene.add(this.ground);

    // Add background elements
    this.createBackgroundElements();
  }

  createBackgroundElements() {
    const starsGeometry = new THREE.BufferGeometry();
    const starsMaterial = new THREE.PointsMaterial({ 
      color: 0xffffff,
      size: 2,
      transparent: true,
      opacity: 0.8
    });

    const starsVertices = [];
    for (let i = 0; i < 200; i++) {
      starsVertices.push(
        (Math.random() - 0.5) * 200,
        Math.random() * 100 + 20,
        (Math.random() - 0.5) * 200
      );
    }

    starsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starsVertices, 3));
    this.stars = new THREE.Points(starsGeometry, starsMaterial);
    this.scene.add(this.stars);
  }

  setCamera(y) {
    const targetY = y + 4;
    const animate = () => {
      const diff = targetY - this.camera.position.y;
      if (Math.abs(diff) > 0.1) {
        this.camera.position.y += diff * 0.1;
        this.camera.lookAt(new THREE.Vector3(0, targetY - 4, 0));
        requestAnimationFrame(animate);
      }
    };
    animate();
  }

  onResize() {
    let viewSize = 30;
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.camera.left = window.innerWidth / -viewSize;
    this.camera.right = window.innerWidth / viewSize;
    this.camera.top = window.innerHeight / viewSize;
    this.camera.bottom = window.innerHeight / -viewSize;
    this.camera.updateProjectionMatrix();
  }

  render() {
    // Animate background elements
    if (this.stars) {
      this.stars.rotation.y += 0.0005;
    }
    
    this.renderer.render(this.scene, this.camera);
  }

  add(elem) {
    this.scene.add(elem);
  }

  remove(elem) {
    this.scene.remove(elem);
  }

  destroy() {
    if (this.renderer) {
      this.container.removeChild(this.renderer.domElement);
      this.renderer.dispose();
    }
    window.removeEventListener('resize', this.onResize);
  }
}

// Enhanced Game class with power-ups and advanced features
class Game {
  static STATES = { LOADING: 'loading', PLAYING: 'playing', READY: 'ready', ENDED: 'ended', RESETTING: 'resetting' };

  constructor(container, setScore, setLevel, setCombo, setMaxCombo, setGameState, setShowInstructions, setPowerUpActive, setPowerUpType, setTimeBonus) {
    this.setScore = setScore;
    this.setLevel = setLevel;
    this.setCombo = setCombo;
    this.setMaxCombo = setMaxCombo;
    this.setGameState = setGameState;
    this.setShowInstructions = setShowInstructions;
    this.setPowerUpActive = setPowerUpActive;
    this.setPowerUpType = setPowerUpType;
    //this.setLives = setLives;
    this.setTimeBonus = setTimeBonus;

    this.stage = new Stage(container);
    this.blocks = [];
    this.state = Game.STATES.LOADING;
    this.level = 1;
    this.combo = 0;
    this.maxCombo = 0;
   // this.lives = 3;
    this.powerUps = {};
    this.powerUpTimer = 0;
    this.lastPlaceTime = Date.now();

    this.newBlocks = new THREE.Group();
    this.placedBlocks = new THREE.Group();
    this.choppedBlocks = new THREE.Group();
    this.effectsGroup = new THREE.Group();

    this.stage.add(this.newBlocks);
    this.stage.add(this.placedBlocks);
    this.stage.add(this.choppedBlocks);
    this.stage.add(this.effectsGroup);

    this.addBlock();
    this.tick();
    this.updateState(Game.STATES.READY);
  }

  updateState(newState) {
    this.state = newState;
    this.setGameState(newState);
  }

  onAction() {
    switch (this.state) {
      case Game.STATES.READY: this.startGame(); break;
      case Game.STATES.PLAYING: this.placeBlock(); break;
      case Game.STATES.ENDED: this.restartGame(); break;
    }
  }

  startGame() {
    if (this.state !== Game.STATES.PLAYING) {
      this.setScore(0);
      this.setLevel(1);
      this.setCombo(0);
      //this.setLives(3);
      this.level = 1;
      this.combo = 0;
     // this.lives = 3;
      this.powerUps = {};
      this.updateState(Game.STATES.PLAYING);
      this.addBlock();
    }
  }

  restartGame() {
    this.updateState(Game.STATES.RESETTING);
    
    // Clear all blocks with animation
    [...this.placedBlocks.children].forEach((block, i) => {
      setTimeout(() => {
        if (block.parent) {
          block.scale.set(0, 0, 0);
          setTimeout(() => this.placedBlocks.remove(block), 200);
        }
      }, i * 50);
    });

    this.blocks = this.blocks.slice(0, 1);
    this.stage.setCamera(2);
    setTimeout(() => this.startGame(), 1000);
  }

  placeBlock() {
    const currentTime = Date.now();
    const timeSinceLastPlace = currentTime - this.lastPlaceTime;
    
    let currentBlock = this.blocks[this.blocks.length - 1];
    let result = currentBlock.place();

    this.newBlocks.remove(currentBlock.mesh);

    if (result.placed) {
      this.placedBlocks.add(result.placed);
      
      // Calculate scoring
      let points = 1;
      let comboBonus = false;
      
      if (result.perfect) {
        points = 5;
        this.combo++;
        comboBonus = true;
        this.createPerfectEffect(result.placed.position);
      } else if (result.accuracy > 0.7) {
        points = 3;
        this.combo++;
        comboBonus = true;
      } else {
        this.combo = 0;
      }

      // Time bonus for quick placement
      if (timeSinceLastPlace < 1000) {
        const timeBonus = Math.floor((1000 - timeSinceLastPlace) / 100);
        points += timeBonus;
        this.setTimeBonus(timeBonus);
        setTimeout(() => this.setTimeBonus(0), 1000);
      }

      // Combo multiplier
      if (this.combo > 1) {
        points *= Math.min(this.combo, 5);
      }

      this.setScore(prev => prev + points);
      this.setCombo(this.combo);
      
      if (this.combo > this.maxCombo) {
        this.maxCombo = this.combo;
        this.setMaxCombo(this.maxCombo);
      }

      // Check for power-ups
      if (this.combo >= 3 && Math.random() < 0.3) {
        this.activateRandomPowerUp();
      }
      
    } else {
      // Block missed - lose a life
      this.combo = 0;
      this.setCombo(0);
     /* this.lives--;
      this.setLives(this.lives);
      
      if (this.lives <= 0) {
        return this.endGame();
      }
        */
      
      // Show damage effect
      this.createMissEffect();
    }

    if (result.chopped) {
      this.choppedBlocks.add(result.chopped);
      this.animateChoppedBlock(result.chopped, result);
    }

    this.lastPlaceTime = currentTime;
    this.addBlock();
  }

  createPerfectEffect(position) {
    // Create sparkle effect
    const sparkles = new THREE.Group();
    
    for (let i = 0; i < 15; i++) {
      const sparkle = new THREE.Mesh(
        new THREE.SphereGeometry(0.1, 8, 6),
        new THREE.MeshBasicMaterial({ 
          color: new THREE.Color().setHSL(0.15, 1, 0.7),
          transparent: true
        })
      );
      
      sparkle.position.set(
        position.x + (Math.random() - 0.5) * 8,
        position.y + Math.random() * 5,
        position.z + (Math.random() - 0.5) * 8
      );
      
      sparkles.add(sparkle);
    }
    
    this.effectsGroup.add(sparkles);
    
    // Animate sparkles
    let opacity = 1;
    const animateSparkles = () => {
      opacity -= 0.05;
      sparkles.children.forEach((sparkle, i) => {
        sparkle.material.opacity = opacity;
        sparkle.position.y += 0.2;
        sparkle.rotation.x += 0.1;
        sparkle.rotation.y += 0.1;
      });
      
      if (opacity > 0) {
        requestAnimationFrame(animateSparkles);
      } else {
        this.effectsGroup.remove(sparkles);
      }
    };
    animateSparkles();
  }

  createMissEffect() {
    // Screen shake effect simulation
    const originalPosition = this.stage.camera.position.clone();
    let shakeIntensity = 0.5;
    let shakeCount = 0;
    
    const shake = () => {
      if (shakeCount < 10) {
        this.stage.camera.position.x = originalPosition.x + (Math.random() - 0.5) * shakeIntensity;
        this.stage.camera.position.z = originalPosition.z + (Math.random() - 0.5) * shakeIntensity;
        shakeIntensity *= 0.9;
        shakeCount++;
        setTimeout(shake, 50);
      } else {
        this.stage.camera.position.copy(originalPosition);
      }
    };
    shake();
  }

  activateRandomPowerUp() {
    const powerUpTypes = ['slowmo', 'precision', 'shield', 'double'];
    const randomPowerUp = powerUpTypes[Math.floor(Math.random() * powerUpTypes.length)];
    
    this.powerUps[randomPowerUp] = true;
    this.powerUpTimer = Date.now() + 5000; // 5 second duration
    
    this.setPowerUpActive(true);
    this.setPowerUpType(randomPowerUp);
    
    // Create power-up pickup effect
    this.createPowerUpEffect(randomPowerUp);
  }

  createPowerUpEffect(type) {
    const colors = {
      slowmo: 0x4dabf7,
      precision: 0x51cf66,
      shield: 0xffd43b,
      double: 0xda77f2
    };
    
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(2, 3, 16),
      new THREE.MeshBasicMaterial({ 
        color: colors[type],
        transparent: true,
        opacity: 0.7,
        side: THREE.DoubleSide
      })
    );
    
    const currentBlock = this.blocks[this.blocks.length - 1];
    ring.position.set(0, currentBlock.position.y + 3, 0);
    ring.rotation.x = -Math.PI / 2;
    
    this.effectsGroup.add(ring);
    
    // Animate ring
    let scale = 0.1;
    let opacity = 0.7;
    const animateRing = () => {
      scale += 0.1;
      opacity -= 0.05;
      ring.scale.set(scale, scale, 1);
      ring.material.opacity = opacity;
      
      if (opacity > 0) {
        requestAnimationFrame(animateRing);
      } else {
        this.effectsGroup.remove(ring);
      }
    };
    animateRing();
  }

  animateChoppedBlock(choppedMesh, result) {
    const direction = result.direction > 0 ? 1 : -1;
    const plane = result.plane;
    
    // Add physics to chopped block
    const animate = () => {
      choppedMesh.position.y -= 0.3;
      choppedMesh.position[plane] += direction * 0.5;
      choppedMesh.rotation.x += 0.05;
      choppedMesh.rotation.z += 0.05;
      
      // Add some bounce when hitting the ground
      if (choppedMesh.position.y < -5 && choppedMesh.userData.bounces < 2) {
        choppedMesh.position.y = -5;
        choppedMesh.userData.velocity = choppedMesh.userData.velocity || -0.3;
        choppedMesh.userData.velocity *= -0.6; // Bounce with energy loss
        choppedMesh.userData.bounces = (choppedMesh.userData.bounces || 0) + 1;
      }
      
      if (choppedMesh.position.y > -30) {
        requestAnimationFrame(animate);
      } else {
        this.choppedBlocks.remove(choppedMesh);
      }
    };
    
    setTimeout(animate, 100);
  }

  addBlock() {
    let lastBlock = this.blocks[this.blocks.length - 1];
    
    if (lastBlock && lastBlock.state === Block.STATES.MISSED ) {
      return this.endGame();
    }

    // Level progression every 10 blocks
    const newScore = this.blocks.length - 1;
    if (newScore % 10 === 0 && newScore > 0) {
      this.level++;
      this.setLevel(this.level);
      this.createLevelUpEffect();
    }

    let newBlock = new Block(lastBlock, this.level, this.powerUps);
    this.newBlocks.add(newBlock.mesh);
    this.blocks.push(newBlock);

    this.stage.setCamera(this.blocks.length * 2);

    if (this.blocks.length >= 5) {
      this.setShowInstructions(false);
    }

    // Add special block types at certain intervals
    if (this.blocks.length % 15 === 0) {
      this.createSpecialBlock(newBlock);
    }
  }

  createLevelUpEffect() {
    // Create level up celebration
    const celebration = new THREE.Group();
    
    for (let i = 0; i < 30; i++) {
      const particle = new THREE.Mesh(
        new THREE.SphereGeometry(0.15, 8, 6),
        new THREE.MeshBasicMaterial({ 
          color: new THREE.Color().setHSL(Math.random(), 1, 0.8),
          transparent: true
        })
      );
      
      const angle = (i / 30) * Math.PI * 2;
      const radius = 5;
      particle.position.set(
        Math.cos(angle) * radius,
        this.blocks.length * 2,
        Math.sin(angle) * radius
      );
      
      celebration.add(particle);
    }
    
    this.effectsGroup.add(celebration);
    
    // Animate celebration
    let time = 0;
    const animateCelebration = () => {
      time += 0.1;
      celebration.children.forEach((particle, i) => {
        particle.position.y += 0.5;
        particle.rotation.x += 0.1;
        particle.rotation.y += 0.1;
        particle.material.opacity = Math.max(0, 1 - time * 0.05);
      });
      
      if (time < 20) {
        requestAnimationFrame(animateCelebration);
      } else {
        this.effectsGroup.remove(celebration);
      }
    };
    animateCelebration();
  }

  createSpecialBlock(block) {
    // Make special blocks glow
    block.material.emissive = new THREE.Color(0x444444);
    
    // Add pulsing effect
    const originalEmissive = block.material.emissive.clone();
    let pulse = 0;
    
    const animate = () => {
      pulse += 0.1;
      const intensity = (Math.sin(pulse) + 1) * 0.5;
      block.material.emissive.copy(originalEmissive).multiplyScalar(intensity);
      
      if (block.mesh.parent) {
        requestAnimationFrame(animate);
      }
    };
    animate();
  }

  updatePowerUps() {
    if (this.powerUpTimer > 0 && Date.now() > this.powerUpTimer) {
      this.powerUps = {};
      this.powerUpTimer = 0;
      this.setPowerUpActive(false);
      this.setPowerUpType('');
    }
  }

  endGame() {
    this.updateState(Game.STATES.ENDED);
    
    // Create end game effect
    this.createEndGameEffect();
  }

  createEndGameEffect() {
    // Tower collapse animation
    const blocks = [...this.placedBlocks.children];
    blocks.reverse().forEach((block, i) => {
      setTimeout(() => {
        if (block.parent) {
          // Add physics to falling blocks
          let fallSpeed = 0;
          let rotationSpeed = (Math.random() - 0.5) * 0.2;
          
          const fall = () => {
            fallSpeed += 0.05;
            block.position.y -= fallSpeed;
            block.rotation.x += rotationSpeed;
            block.rotation.z += rotationSpeed * 0.5;
            
            if (block.position.y > -50) {
              requestAnimationFrame(fall);
            } else {
              this.placedBlocks.remove(block);
            }
          };
          fall();
        }
      }, i * 100);
    });
  }

  tick() {
    if (this.blocks.length > 0) {
      this.blocks[this.blocks.length - 1].tick();
    }
    
    this.updatePowerUps();
    this.stage.render();
    this.animationFrame = requestAnimationFrame(() => this.tick());
  }

  destroy() {
    if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame);
    }
    if (this.stage) {
      this.stage.destroy();
    }
  }
}

export default StackTowerGame;