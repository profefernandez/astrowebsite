import * as THREE from 'three';

interface ParticleFieldOptions {
  container: HTMLElement;
  particleCount?: number;
  color?: number;
  connectionDistance?: number;
  mouseInfluence?: number;
}

export class ParticleField {
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private particles: THREE.Points;
  private positions: Float32Array;
  private velocities: Float32Array;
  private connectionLines: THREE.LineSegments;
  private mouse: THREE.Vector2;
  private raycaster: THREE.Raycaster;
  private container: HTMLElement;
  private animationId: number = 0;
  private particleCount: number;
  private connectionDistance: number;
  private mouseInfluence: number;

  constructor(options: ParticleFieldOptions) {
    const {
      container,
      particleCount = 120,
      color = 0xf5a623,
      connectionDistance = 150,
      mouseInfluence = 100,
    } = options;

    this.container = container;
    this.particleCount = particleCount;
    this.connectionDistance = connectionDistance;
    this.mouseInfluence = mouseInfluence;
    this.mouse = new THREE.Vector2(-9999, -9999);
    this.raycaster = new THREE.Raycaster();

    // Scene
    this.scene = new THREE.Scene();

    // Camera
    const aspect = container.clientWidth / container.clientHeight;
    this.camera = new THREE.PerspectiveCamera(75, aspect, 0.1, 1000);
    this.camera.position.z = 400;

    // Renderer
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
    });
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setClearColor(0x000000, 0);
    container.appendChild(this.renderer.domElement);

    // Particles
    const geometry = new THREE.BufferGeometry();
    this.positions = new Float32Array(particleCount * 3);
    this.velocities = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      this.positions[i * 3] = (Math.random() - 0.5) * 800;
      this.positions[i * 3 + 1] = (Math.random() - 0.5) * 600;
      this.positions[i * 3 + 2] = (Math.random() - 0.5) * 200;
      this.velocities[i * 3] = (Math.random() - 0.5) * 0.5;
      this.velocities[i * 3 + 1] = (Math.random() - 0.5) * 0.5;
      this.velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.2;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));

    const material = new THREE.PointsMaterial({
      color,
      size: 3,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });

    this.particles = new THREE.Points(geometry, material);
    this.scene.add(this.particles);

    // Connection lines
    const lineGeometry = new THREE.BufferGeometry();
    const linePositions = new Float32Array(particleCount * particleCount * 6);
    lineGeometry.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
    const lineMaterial = new THREE.LineBasicMaterial({
      color,
      transparent: true,
      opacity: 0.15,
      blending: THREE.AdditiveBlending,
    });
    this.connectionLines = new THREE.LineSegments(lineGeometry, lineMaterial);
    this.scene.add(this.connectionLines);

    // Events
    window.addEventListener('mousemove', this.onMouseMove);
    window.addEventListener('resize', this.onResize);

    this.animate();
  }

  private onMouseMove = (event: MouseEvent) => {
    const rect = this.container.getBoundingClientRect();
    this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  };

  private onResize = () => {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  };

  private animate = () => {
    this.animationId = requestAnimationFrame(this.animate);

    // Move particles
    for (let i = 0; i < this.particleCount; i++) {
      this.positions[i * 3] += this.velocities[i * 3];
      this.positions[i * 3 + 1] += this.velocities[i * 3 + 1];
      this.positions[i * 3 + 2] += this.velocities[i * 3 + 2];

      // Bounce at boundaries
      if (Math.abs(this.positions[i * 3]) > 400) this.velocities[i * 3] *= -1;
      if (Math.abs(this.positions[i * 3 + 1]) > 300) this.velocities[i * 3 + 1] *= -1;
      if (Math.abs(this.positions[i * 3 + 2]) > 100) this.velocities[i * 3 + 2] *= -1;
    }

    this.particles.geometry.attributes.position.needsUpdate = true;

    // Update connections
    const linePositions = this.connectionLines.geometry.attributes.position.array as Float32Array;
    let lineIndex = 0;

    for (let i = 0; i < this.particleCount; i++) {
      for (let j = i + 1; j < this.particleCount; j++) {
        const dx = this.positions[i * 3] - this.positions[j * 3];
        const dy = this.positions[i * 3 + 1] - this.positions[j * 3 + 1];
        const dz = this.positions[i * 3 + 2] - this.positions[j * 3 + 2];
        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

        if (dist < this.connectionDistance) {
          linePositions[lineIndex++] = this.positions[i * 3];
          linePositions[lineIndex++] = this.positions[i * 3 + 1];
          linePositions[lineIndex++] = this.positions[i * 3 + 2];
          linePositions[lineIndex++] = this.positions[j * 3];
          linePositions[lineIndex++] = this.positions[j * 3 + 1];
          linePositions[lineIndex++] = this.positions[j * 3 + 2];
        }
      }
    }

    // Zero out remaining line positions
    for (let i = lineIndex; i < linePositions.length; i++) {
      linePositions[i] = 0;
    }

    this.connectionLines.geometry.attributes.position.needsUpdate = true;
    this.connectionLines.geometry.setDrawRange(0, lineIndex / 3);

    // Subtle camera sway based on mouse
    this.camera.position.x += (this.mouse.x * 30 - this.camera.position.x) * 0.02;
    this.camera.position.y += (this.mouse.y * 20 - this.camera.position.y) * 0.02;
    this.camera.lookAt(this.scene.position);

    this.renderer.render(this.scene, this.camera);
  };

  destroy() {
    cancelAnimationFrame(this.animationId);
    window.removeEventListener('mousemove', this.onMouseMove);
    window.removeEventListener('resize', this.onResize);
    this.renderer.dispose();
    this.particles.geometry.dispose();
    (this.particles.material as THREE.Material).dispose();
    this.connectionLines.geometry.dispose();
    (this.connectionLines.material as THREE.Material).dispose();
    if (this.renderer.domElement.parentNode) {
      this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
    }
  }
}
