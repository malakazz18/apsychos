import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { Vector3, Box3 } from "three";
import { CharacterMotion } from "../characters/CharacterMotion.ts";

test("A's shipped skeleton plays seated and standing poses and stays still in reduced motion", async()=>{
  const bytes=readFileSync(new URL("../characters/models/a-motion.glb",import.meta.url));
  const length=bytes.readUInt32LE(12), doc=JSON.parse(bytes.toString("utf8",20,20+length));
  // Keep geometry, weights and bind matrices. Node has no image decoder.
  for (const material of doc.materials) {
    delete material.pbrMetallicRoughness.baseColorTexture;
    delete material.emissiveTexture;
  }
  const header=Buffer.from(JSON.stringify(doc)), padded=Math.ceil(header.length/4)*4;
  const slim=Buffer.alloc(bytes.length-length+padded,32);
  bytes.copy(slim,0,0,20);slim.writeUInt32LE(slim.length,8);slim.writeUInt32LE(padded,12);
  header.copy(slim,20);bytes.copy(slim,20+padded,20+length);
  const {scene,animations}=await new GLTFLoader().parseAsync(slim.buffer.slice(slim.byteOffset,slim.byteOffset+slim.length),"");
  const head=scene.getObjectByName("mixamorigHead"), hip=scene.getObjectByName("mixamorigHips");
  assert.ok(head && hip && scene.getObjectByName("mixamorigLeftHand"));
  const player=new CharacterMotion(scene,animations,true);
  player.update(.05,true,"idle",0,0,false);
  const body = scene.getObjectsByProperty("isSkinnedMesh",true)[0];
  assert.ok(body?.geometry.getAttribute("skinWeight"));
  function bodySample() {
    scene.updateMatrixWorld(true);
    const vertices=[];
    for(let i=0;i<body.geometry.attributes.position.count;i+=97)
      vertices.push(body.localToWorld(body.getVertexPosition(i,new Vector3())));
    return vertices;
  }
  const first=bodySample();
  for(let frame=0;frame<40;frame++) player.update(.025,true,"idle",0,0,false);
  const breathed=bodySample();
  assert.ok(first.some((point,i)=>point.distanceTo(breathed[i])>.001),"seated mesh must move");
  const chairBytes=readFileSync(new URL("../characters/models/chair-web.glb",import.meta.url));
  const chair=await new GLTFLoader().parseAsync(chairBytes.buffer.slice(chairBytes.byteOffset,chairBytes.byteOffset+chairBytes.length),"");
  const chairBox=new Box3().setFromObject(chair.scene);
  const seatedHip=hip.getWorldPosition(new Vector3()).add(new Vector3(0,.25,-.15));
  assert.ok(chairBox.containsPoint(seatedHip),"hips must be inside the chair footprint at sitting height");
  const seated=hip.position.clone();
  for(let frame=0;frame<80;frame++) player.update(.025,false,"listen",0,.5,false);
  assert.ok(hip.position.distanceTo(seated)>.01);
  const standing=bodySample();
  for(let frame=0;frame<40;frame++) player.update(.025,false,"listen",0,.5,false);
  assert.ok(bodySample().some((point,i)=>point.distanceTo(standing[i])>.001),"standing mesh must move");
  player.update(.02,false,"bow",0,.5,true);
  const bowed=head.quaternion.clone();
  for(let frame=0;frame<100;frame++) player.update(.02,false,"bow",1,.5,true);
  assert.ok(head.quaternion.angleTo(bowed)<.00001);
  assert.equal(player.blink,0);
  player.dispose();
});
