// PRUEBA del motor 3D (aislada: no usa ni toca nada de la fabrica actual). 9 s verticales, sin voz.
// Escena 1: huevo bajo un foco. Escena 2: gallina en una granja. Escena 3: huevo en corte con etiquetas.
import React from 'react';
import {registerRoot, Composition, AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig, interpolate, spring} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';

const Camara = ({pos, mira}) => {
  const camera = useThree((s) => s.camera);
  camera.position.set(...pos);
  camera.lookAt(new THREE.Vector3(...mira));
  camera.updateProjectionMatrix();
  return null;
};
const M = ({color, rough = 0.65, ...p}) => <meshStandardMaterial color={color} roughness={rough} {...p} />;
const Bola = ({p, s = [1, 1, 1], r = 1, color, rot = [0, 0, 0], extra = {}}) => (
  <mesh position={p} scale={s} rotation={rot} castShadow receiveShadow><sphereGeometry args={[r, 48, 32]} /><M color={color} {...extra} /></mesh>
);
const Caja = ({p, d, color, rot = [0, 0, 0]}) => <mesh position={p} rotation={rot} castShadow receiveShadow><boxGeometry args={d} /><M color={color} /></mesh>;
const Cono = ({p, r, h, color, rot = [0, 0, 0]}) => <mesh position={p} rotation={rot} castShadow><coneGeometry args={[r, h, 24]} /><M color={color} /></mesh>;

// huevo: esfera afilada por arriba
const geoHuevo = (() => { const g = new THREE.SphereGeometry(1, 64, 48), v = g.attributes.position; for (let i = 0; i < v.count; i++) { const y = v.getY(i), k = 1 - 0.14 * y; v.setXYZ(i, v.getX(i) * k * 0.82, y * 1.15, v.getZ(i) * k * 0.82); } g.computeVertexNormals(); return g; })();
const Huevo = ({p = [0, 0, 0], s = 1, color = '#f3dcc0', extra = {}, rot = [0, 0, 0]}) => (
  <mesh geometry={geoHuevo} position={p} scale={s} rotation={rot} castShadow receiveShadow><M color={color} rough={0.45} {...extra} /></mesh>
);

const Gallina = ({t, p}) => {
  const paso = Math.sin(t * 7), cabeceo = Math.sin(t * 7) * 0.12, pico = Math.max(0, Math.sin(t * 1.8 - 1)) ** 6;
  return (
    <group position={p}>
      <Bola p={[0, 1.25, 0]} s={[1.15, 0.92, 0.9]} color="#f7f4ee" />
      {[-1, 1].map((l) => <Bola key={l} p={[-0.1, 1.3, l * 0.82]} s={[0.75, 0.48, 0.18]} rot={[l * Math.sin(t * 14) * 0.12, 0, 0.12]} color="#e7e1d6" />)}
      {[0, 1, 2, 3].map((i) => <Bola key={i} p={[-1.15 - i * 0.07, 1.55 + i * 0.17, 0]} s={[0.55 - i * 0.06, 0.16, 0.22]} rot={[0, 0, -0.55 - i * 0.2]} color="#efeae1" />)}
      <group position={[0.82 + cabeceo, 1.95 - pico * 0.75, 0]} rotation={[0, 0, -pico * 0.9]}>
        <Bola p={[0, 0, 0]} s={[0.46, 0.62, 0.42]} color="#f7f4ee" />
        <Bola p={[0.12, 0.45, 0]} r={0.36} color="#faf7f1" />
        {[-1, 1].map((l) => <Bola key={l} p={[0.32, 0.55, l * 0.29]} r={0.065} color="#141012" extra={{roughness: 0.1}} />)}
        <Cono p={[0.55, 0.43, 0]} r={0.13} h={0.34} color="#f2a51e" rot={[0, 0, -Math.PI / 2]} />
        {[0, 1, 2].map((i) => <Bola key={i} p={[-0.05 + i * 0.13, 0.82 - Math.abs(i - 1) * 0.05, 0]} s={[0.1, 0.15, 0.07]} color="#d8302a" />)}
        <Bola p={[0.42, 0.22, 0]} s={[0.07, 0.15, 0.07]} color="#d8302a" />
      </group>
      {[-1, 1].map((l) => (
        <group key={l} position={[0.05, 0.55, l * 0.35]} rotation={[0, 0, l * paso * 0.42]}>
          <Caja p={[0, -0.28, 0]} d={[0.09, 0.62, 0.09]} color="#f2a51e" />
          {[-0.45, 0, 0.45].map((a) => <Caja key={a} p={[0.15, -0.58, a * 0.2]} d={[0.32, 0.06, 0.06]} rot={[0, -a, 0]} color="#f2a51e" />)}
        </group>
      ))}
    </group>
  );
};

const azar = (i) => { const x = Math.sin(i * 91.7) * 43758.5453; return x - Math.floor(x); };
const Luces = ({calida = '#fff1d6', ambiente = 0.75}) => (
  <>
    <hemisphereLight args={['#dfeaff', '#4a3a28', ambiente]} />
    <directionalLight position={[5, 8, 6]} intensity={2.1} color={calida} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-9} shadow-camera-right={9} shadow-camera-top={9} shadow-camera-bottom={-9} />
  </>
);

const Foco = ({t, f, fps}) => {
  const crece = spring({frame: f - 8, fps, config: {damping: 14}});
  return (
    <>
      <Camara pos={[Math.sin(t * 0.55) * 3.2, 2.1, 7.6 - t * 0.55]} mira={[0, 1.25, 0]} />
      <color attach="background" args={['#2a1606']} />
      <fog attach="fog" args={['#2a1606', 9, 20]} />
      <Luces ambiente={0.45} />
      <spotLight position={[0, 7, 1]} angle={0.42} penumbra={0.7} intensity={90} color="#ffd98a" castShadow />
      <mesh position={[0, 3.4, 0]}><coneGeometry args={[1.9, 6.4, 48, 1, true]} /><meshBasicMaterial color="#ffd98a" transparent opacity={0.09} side={THREE.DoubleSide} depthWrite={false} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[14, 64]} /><M color="#7a4a1c" /></mesh>
      <Huevo p={[0, 0.5 + crece * 0.75, 0]} s={0.45 + crece * 0.75} color="#ffcf52" extra={{metalness: 0.25, emissive: '#7a4a00', emissiveIntensity: 0.5}} rot={[0, t * 0.9, 0]} />
      {[-1, 1].map((l) => <Huevo key={l} p={[l * 2.3, 0.75, -1.2]} s={0.65} />)}
      {Array.from({length: 70}, (_, i) => <Bola key={i} p={[(azar(i) - 0.5) * 7, (azar(i + 1) * 6 + t * 0.25) % 6, (azar(i + 2) - 0.5) * 4]} r={0.018} color="#ffe9a8" extra={{emissive: '#ffdf80', emissiveIntensity: 2}} />)}
    </>
  );
};

const Granja = ({t}) => (
  <>
    <Camara pos={[-1.6 + t * 0.9, 3.3, 12.6 - t * 0.6]} mira={[0.1, 1.45, 0]} />
    <color attach="background" args={['#bfe0ff']} />
    <fog attach="fog" args={['#cfe6ff', 14, 32]} />
    <Luces />
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[80, 80]} /><M color="#5e9c35" /></mesh>
    {Array.from({length: 420}, (_, i) => <Cono key={i} p={[(azar(i) - 0.5) * 16, 0.14, (azar(i + 7) - 0.5) * 12]} r={0.035} h={0.28 + azar(i + 3) * 0.18} color={i % 3 ? '#4f8a2c' : '#77b545'} />)}
    {Array.from({length: 12}, (_, i) => <Caja key={i} p={[-9 + i * 1.65, 0.85, -3.4]} d={[0.2, 1.7, 0.2]} color="#8a5a2e" />)}
    {[0.75, 1.35].map((y) => <Caja key={y} p={[0, y, -3.4]} d={[20, 0.14, 0.12]} color="#a06c38" />)}
    {Array.from({length: 11}, (_, i) => (
      <group key={i} position={[-11 + i * 2.2 + azar(i), 0, -8 - azar(i + 5) * 5]}>
        <Caja p={[0, 0.9, 0]} d={[0.3, 1.8, 0.3]} color="#6b4423" />
        <Bola p={[0, 2.4, 0]} r={1.15} color="#3d7a2a" /><Bola p={[0.5, 2.9, 0.2]} r={0.7} color="#4b8f33" />
      </group>
    ))}
    {[0, 1, 2, 3, 4].map((i) => <Bola key={i} p={[-7 + i * 3.4 + t * 0.35, 6.2 + azar(i), -12]} s={[1.5, 0.55, 0.7]} color="#ffffff" />)}
    <group position={[0.75, 0, 1.5]}>
      <mesh position={[0, 0.14, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow><torusGeometry args={[0.72, 0.2, 14, 40]} /><M color="#b88a3c" rough={0.9} /></mesh>
      {[[-0.25, 0.05], [0.28, -0.1], [0.02, 0.3]].map(([x, z], i) => <Huevo key={i} p={[x, 0.42, z]} s={0.28} rot={[0, 0, (i - 1) * 0.35]} />)}
    </group>
    <Gallina t={t} p={[-0.85 + t * 0.28, 0, 0.2]} />
  </>
);

const Corte = ({t}) => (
  <>
    <Camara pos={[Math.sin(t * 0.7) * 2.6, 0.9, 10 - t * 0.35]} mira={[0, 0, 0]} />
    <color attach="background" args={['#12244a']} />
    <Luces calida="#ffffff" ambiente={1} />
    {/* cascara transparente, clara y yema */}
    <Huevo s={1.65} color="#ffe9c9" extra={{transparent: true, opacity: 0.16, depthWrite: false, emissive: '#6a5a40', emissiveIntensity: 0.5}} />
    <Huevo s={1.4} color="#ffffff" extra={{transparent: true, opacity: 0.14, depthWrite: false, emissive: '#8090b0', emissiveIntensity: 0.4}} />
    <Bola p={[0, -0.12 + Math.sin(t * 2) * 0.05, 0]} r={0.68 + Math.sin(t * 3) * 0.012} color="#ffb000" extra={{emissive: '#d87800', emissiveIntensity: 0.75, roughness: 0.3}} />
    <Bola p={[0.2, 0.22, 0.6]} r={0.09} color="#fff3d0" />
    {Array.from({length: 26}, (_, i) => { const a = t * 0.6 + i * 0.7, r = 0.82 + azar(i) * 0.25; return <Bola key={i} p={[Math.cos(a) * r, (azar(i + 9) - 0.5) * 1.9, Math.sin(a) * r]} r={0.035} color="#bfe6ff" extra={{emissive: '#6ac8ff', emissiveIntensity: 0.8}} />; })}
  </>
);

// palabras que aparecen una a una, con la actual resaltada (como en tus referencias)
const Texto = ({frase, dur}) => {
  const f = useCurrentFrame(), pal = frase.split(' '), n = Math.min(pal.length, 1 + Math.floor((f / (dur * 0.75)) * pal.length));
  return (
    <div style={{position: 'absolute', top: 230, left: 80, right: 80, textAlign: 'center', fontFamily: 'sans-serif', fontWeight: 800, fontSize: 66, lineHeight: 1.35, color: '#fff', textShadow: '0 4px 14px rgba(0,0,0,.8)'}}>
      {pal.slice(0, n).map((w, i) => <span key={i} style={{display: 'inline-block', margin: '0 9px', padding: '0 10px', borderRadius: 12, background: i === n - 1 ? '#2f6fed' : 'transparent'}}>{w}</span>)}
    </div>
  );
};
const Etiqueta = ({x, y, texto, desde}) => {
  const f = useCurrentFrame(), a = interpolate(f, [desde, desde + 10], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <div style={{position: 'absolute', left: x, top: y, opacity: a, transform: `scale(${0.8 + a * 0.2})`, background: '#10141f', color: '#ffd34d', fontFamily: 'sans-serif', fontWeight: 800, fontSize: 44, padding: '14px 24px', borderRadius: 18, border: '3px solid #ffd34d'}}>{texto}</div>;
};

const Escena = ({Tres, frase, dur, children}) => {
  const f = useCurrentFrame(), {fps, width, height} = useVideoConfig();
  return (
    <AbsoluteFill style={{opacity: interpolate(f, [0, 6], [0, 1], {extrapolateRight: 'clamp'})}}>
      <ThreeCanvas width={width} height={height} shadows camera={{fov: 40, position: [0, 2, 8]}}><Tres t={f / fps} f={f} fps={fps} /></ThreeCanvas>
      <Texto frase={frase} dur={dur} />
      {children}
    </AbsoluteFill>
  );
};

const Demo = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Sequence durationInFrames={90}><Escena Tres={Foco} dur={90} frase="¿Qué fue primero, el huevo o la gallina?" /></Sequence>
    <Sequence from={90} durationInFrames={90}><Escena Tres={Granja} dur={90} frase="La gallina existe hace apenas unos miles de años" /></Sequence>
    <Sequence from={180} durationInFrames={90}>
      <Escena Tres={Corte} dur={90} frase="Los huevos, hace más de 300 millones">
        <Etiqueta x={90} y={760} texto="CÁSCARA" desde={20} /><Etiqueta x={700} y={1010} texto="YEMA" desde={35} /><Etiqueta x={110} y={1260} texto="CLARA" desde={50} />
      </Escena>
    </Sequence>
  </AbsoluteFill>
);
registerRoot(() => <Composition id="Demo" component={Demo} durationInFrames={270} fps={30} width={1080} height={1920} />);
