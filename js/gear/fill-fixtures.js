'use strict';
App.GEAR.fixtures.push(
  // ARRI
  { brand: 'ARRI', model: 'SkyPanel S30', kind: 'LED panel / matrix', notes: '' },
  { brand: 'ARRI', model: 'SkyPanel S30-C', kind: 'LED panel / matrix', notes: '' },
  { brand: 'ARRI', model: 'SkyPanel S60', kind: 'LED panel / matrix', notes: '' },
  { brand: 'ARRI', model: 'SkyPanel S60-C', kind: 'LED panel / matrix', notes: '' },
  { brand: 'ARRI', model: 'SkyPanel S120-C', kind: 'LED panel / matrix', notes: '' },
  { brand: 'ARRI', model: 'SkyPanel S360-C', kind: 'LED panel / matrix', notes: '' },
  { brand: 'ARRI', model: 'M18 HMI Fresnel', kind: 'Fresnel', notes: 'HMI' },
  { brand: 'ARRI', model: 'M40 HMI Fresnel', kind: 'Fresnel', notes: 'HMI' },
  { brand: 'ARRI', model: 'M90 HMI Fresnel', kind: 'Fresnel', notes: 'HMI' },

  // Robe
  { brand: 'Robe', model: 'ColorSpot 1200E AT', kind: 'Spot', notes: '' },
  { brand: 'Robe', model: 'ColorSpot 2500E AT', kind: 'Spot', notes: '' },
  { brand: 'Robe', model: 'ColorWash 2500E AT', kind: 'Wash', notes: '' },

  // ETC
  { brand: 'ETC', model: 'ColorSource Spot', kind: 'LED PAR', notes: '' },

  // Martin
  { brand: 'Martin', model: 'MAC 250 Entour', kind: 'Wash', notes: '' },
  { brand: 'Martin', model: 'MAC TW1', kind: 'Wash', notes: '' },
  { brand: 'Martin', model: 'MAC Aura', kind: 'Wash', notes: '' },

  // Clay Paky
  { brand: 'Clay Paky', model: 'Alpha Beam 1500', kind: 'Beam', notes: '' },
  { brand: 'Clay Paky', model: 'Alpha Spot HPE 1200', kind: 'Spot', notes: '' },

  // Elation
  { brand: 'Elation', model: 'Chorus Line', kind: 'Pixel batten / LED bar', notes: '' },

  // Chauvet Professional
  { brand: 'Chauvet Professional', model: 'COLORado 1 Quad Zoom', kind: 'LED PAR', notes: '' },

  // Chauvet DJ
  { brand: 'Chauvet DJ', model: 'COLORdash Quad-Bar 18', kind: 'Pixel batten / LED bar', notes: '' },

  // ADJ
  { brand: 'ADJ', model: 'Vizi Beam RXONE', kind: 'Beam', notes: '' },
  { brand: 'ADJ', model: 'Focus Spot Three', kind: 'Spot', notes: '' },

  // High End Systems
  { brand: 'High End Systems', model: 'Dataflash AT', kind: 'Strobe', notes: '' },
  { brand: 'High End Systems', model: 'Trackspot', kind: 'Spot', notes: '' },
  { brand: 'High End Systems', model: 'Studio Color', kind: 'Wash', notes: '' },
  { brand: 'High End Systems', model: 'SolaHyBeam', kind: 'Hybrid', notes: '' },

  // Vari-Lite
  { brand: 'Vari-Lite', model: 'VL4000 Spot', kind: 'Spot', notes: '' },

  // Cameo
  { brand: 'Cameo', model: 'Flat PRO', kind: 'LED PAR', notes: '' },

  // Selecon
  { brand: 'Selecon', model: 'PLprofile', kind: 'Ellipsoidal / profile (static)', notes: '' },
  { brand: 'Selecon', model: 'PLfresnel', kind: 'Fresnel', notes: '' },

  // Strong
  { brand: 'Strong', model: 'Super Trouper', kind: 'Follow spot', notes: '' },
  { brand: 'Strong', model: 'Gladiator', kind: 'Follow spot', notes: '' },

  // Event Lighting (Australian)
  { brand: 'Event Lighting', model: 'PAR 12x8A RGBWA', kind: 'LED PAR', notes: 'Pro range' },
  { brand: 'Event Lighting', model: 'PAR 5x12 RGBWAU', kind: 'LED PAR', notes: 'Pro range' },
  { brand: 'Event Lighting', model: 'M1S 190W', kind: 'Spot', notes: 'Pro range' },
  { brand: 'Event Lighting', model: 'M1H 420W', kind: 'Hybrid', notes: 'Pro range' },
  { brand: 'Event Lighting', model: 'PAR12X8L', kind: 'LED PAR', notes: 'Lite range' },
  { brand: 'Event Lighting', model: 'PAR12X12L', kind: 'LED PAR', notes: 'Lite range' },
  { brand: 'Event Lighting', model: 'LM6X15', kind: 'Wash', notes: 'Lite range' },

  // Prolights (distributed in AU by Show Technology)
  { brand: 'Prolights', model: 'Astra', kind: 'LED PAR', notes: '' },
  { brand: 'Prolights', model: 'Jet', kind: 'LED PAR', notes: '' },
  { brand: 'Prolights', model: 'VersaPar', kind: 'LED PAR', notes: '' },
  { brand: 'Prolights', model: 'ArcPar 7', kind: 'LED PAR', notes: '' },
  { brand: 'Prolights', model: 'ArcPar 18', kind: 'LED PAR', notes: '' },
  { brand: 'Prolights', model: 'ArcShine 6', kind: 'Pixel batten / LED bar', notes: '' },
  { brand: 'Prolights', model: 'Astra Hybrid330', kind: 'Hybrid', notes: '' },
  { brand: 'Prolights', model: 'Jade Hybrid', kind: 'Hybrid', notes: '' },
  { brand: 'Prolights', model: 'Sunblast FLX', kind: 'Strobe', notes: '' },

  // Showtec (UK-distributed; AU availability unconfirmed)
  { brand: 'Showtec', model: 'Shark The Meg Hybrid One 160W', kind: 'Hybrid', notes: '' },
  { brand: 'Showtec', model: 'Cameleon Spot 7Q6', kind: 'Spot', notes: '' },
  { brand: 'Showtec', model: 'Cameleon Spot 12Q6', kind: 'Spot', notes: '' },
  { brand: 'Showtec', model: 'Cameleon Spot 18Q6', kind: 'Spot', notes: '' },
  { brand: 'Showtec', model: 'Helix M1100 Q4 Mobile', kind: 'Wash', notes: '' },
  { brand: 'Showtec', model: 'Stage Blinder FLEX Blaze 100W', kind: 'Blinder', notes: '' },

  // Generic conventional
  { brand: 'Generic', model: 'PAR 36 pinspot', kind: 'PAR (conventional)', notes: '' },
  { brand: 'Generic', model: 'PAR 56 pinspot', kind: 'PAR (conventional)', notes: '' },
  { brand: 'Generic', model: 'LED PAR 36 RGBW', kind: 'LED PAR', notes: '' },
  { brand: 'Generic', model: '300W Fresnel', kind: 'Fresnel', notes: '' },
  { brand: 'Generic', model: '1K PC', kind: 'Spot', notes: '' },
  { brand: 'Generic', model: '2K PC', kind: 'Spot', notes: '' },
  { brand: 'Generic', model: '1K cyc flood', kind: 'Cyc / flood', notes: '' },
);
