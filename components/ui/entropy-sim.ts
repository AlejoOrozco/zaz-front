const NEIGHBOR_RADIUS = 100;
const LINK_RADIUS = 50;
const CELL_SIZE = 50;
const NEIGHBOR_REFRESH_FRAMES = 12;

export interface EntropyParticle {
  x: number;
  y: number;
  size: number;
  order: boolean;
  vx: number;
  vy: number;
  originalX: number;
  originalY: number;
  influence: number;
  neighbors: EntropyParticle[];
}

export interface EntropyWorld {
  size: number;
  particles: EntropyParticle[];
  buckets: Map<number, EntropyParticle[]>;
}

function cellKey(x: number, y: number): number {
  const cellX = Math.floor(x / CELL_SIZE);
  const cellY = Math.floor(y / CELL_SIZE);
  return cellX * 73856093 + cellY * 19349663;
}

function createParticle(x: number, y: number, order: boolean): EntropyParticle {
  return {
    x,
    y,
    size: 2,
    order,
    vx: (Math.random() - 0.5) * 2,
    vy: (Math.random() - 0.5) * 2,
    originalX: x,
    originalY: y,
    influence: 0,
    neighbors: [],
  };
}

export function createEntropyWorld(size: number, gridSize: number): EntropyWorld {
  const particles: EntropyParticle[] = [];
  const spacing = size / gridSize;

  for (let i = 0; i < gridSize; i += 1) {
    for (let j = 0; j < gridSize; j += 1) {
      const x = spacing * i + spacing / 2;
      const y = spacing * j + spacing / 2;
      particles.push(createParticle(x, y, x >= size / 2));
    }
  }

  return { size, particles, buckets: new Map() };
}

function rebuildBuckets(world: EntropyWorld): void {
  world.buckets.clear();
  for (const particle of world.particles) {
    const key = cellKey(particle.x, particle.y);
    const bucket = world.buckets.get(key);
    if (bucket) {
      bucket.push(particle);
      continue;
    }
    world.buckets.set(key, [particle]);
  }
}

function collectNeighbors(
  world: EntropyWorld,
  particle: EntropyParticle,
): EntropyParticle[] {
  const neighbors: EntropyParticle[] = [];
  const minX = Math.floor((particle.x - NEIGHBOR_RADIUS) / CELL_SIZE);
  const maxX = Math.floor((particle.x + NEIGHBOR_RADIUS) / CELL_SIZE);
  const minY = Math.floor((particle.y - NEIGHBOR_RADIUS) / CELL_SIZE);
  const maxY = Math.floor((particle.y + NEIGHBOR_RADIUS) / CELL_SIZE);

  for (let cellX = minX; cellX <= maxX; cellX += 1) {
    for (let cellY = minY; cellY <= maxY; cellY += 1) {
      const bucket = world.buckets.get(cellX * 73856093 + cellY * 19349663);
      if (!bucket) continue;
      for (const other of bucket) {
        if (other === particle) continue;
        const distance = Math.hypot(particle.x - other.x, particle.y - other.y);
        if (distance < NEIGHBOR_RADIUS) neighbors.push(other);
      }
    }
  }

  return neighbors;
}

export function refreshNeighbors(world: EntropyWorld): void {
  rebuildBuckets(world);
  for (const particle of world.particles) {
    particle.neighbors = collectNeighbors(world, particle);
  }
}

function updateOrdered(particle: EntropyParticle): void {
  const dx = particle.originalX - particle.x;
  const dy = particle.originalY - particle.y;
  let chaosX = 0;
  let chaosY = 0;

  for (const neighbor of particle.neighbors) {
    if (neighbor.order) continue;
    const distance = Math.hypot(particle.x - neighbor.x, particle.y - neighbor.y);
    const strength = Math.max(0, 1 - distance / NEIGHBOR_RADIUS);
    chaosX += neighbor.vx * strength;
    chaosY += neighbor.vy * strength;
    particle.influence = Math.max(particle.influence, strength);
  }

  particle.x += dx * 0.05 * (1 - particle.influence) + chaosX * particle.influence;
  particle.y += dy * 0.05 * (1 - particle.influence) + chaosY * particle.influence;
  particle.influence *= 0.99;
}

function updateChaos(particle: EntropyParticle, size: number): void {
  particle.vx = (particle.vx + (Math.random() - 0.5) * 0.5) * 0.95;
  particle.vy = (particle.vy + (Math.random() - 0.5) * 0.5) * 0.95;
  particle.x += particle.vx;
  particle.y += particle.vy;

  if (particle.x < 0 || particle.x > size / 2) particle.vx *= -1;
  if (particle.y < 0 || particle.y > size) particle.vy *= -1;
  particle.x = Math.max(0, Math.min(size / 2, particle.x));
  particle.y = Math.max(0, Math.min(size, particle.y));
}

export function stepEntropyWorld(world: EntropyWorld, frame: number): void {
  if (frame % NEIGHBOR_REFRESH_FRAMES === 0) refreshNeighbors(world);
  for (const particle of world.particles) {
    if (particle.order) {
      updateOrdered(particle);
      continue;
    }
    updateChaos(particle, world.size);
  }
}

function hexAlpha(color: string, alpha: number): string {
  return `${color}${Math.round(alpha * 255)
    .toString(16)
    .padStart(2, "0")}`;
}

export function drawEntropyWorld(
  context: CanvasRenderingContext2D,
  world: EntropyWorld,
  color: string,
): void {
  context.clearRect(0, 0, world.size, world.size);

  for (const particle of world.particles) {
    const alpha = particle.order ? 0.8 - particle.influence * 0.5 : 0.8;
    context.fillStyle = hexAlpha(color, alpha);
    context.fillRect(
      particle.x - particle.size,
      particle.y - particle.size,
      particle.size * 2,
      particle.size * 2,
    );

    for (const neighbor of particle.neighbors) {
      const distance = Math.hypot(
        particle.x - neighbor.x,
        particle.y - neighbor.y,
      );
      if (distance >= LINK_RADIUS) continue;
      context.strokeStyle = hexAlpha(color, 0.2 * (1 - distance / LINK_RADIUS));
      context.beginPath();
      context.moveTo(particle.x, particle.y);
      context.lineTo(neighbor.x, neighbor.y);
      context.stroke();
    }
  }

  context.strokeStyle = `${color}4D`;
  context.lineWidth = 0.5;
  context.beginPath();
  context.moveTo(world.size / 2, 0);
  context.lineTo(world.size / 2, world.size);
  context.stroke();
}

export function gridSizeForViewport(width: number): number {
  if (width < 768) return 14;
  return 18;
}
