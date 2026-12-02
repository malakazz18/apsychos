import { AnimationMixer, AnimationUtils, MathUtils, Quaternion, type AnimationClip, type Object3D } from "three";

export type Pose = "idle" | "listen" | "memory" | "bow";
export class CharacterMotion {
  private mixer: AnimationMixer;
  private sitting;
  private standing;
  private seatedBreath;
  private head;
  private spine;
  private arm;
  private baseHead = new Quaternion();
  private baseSpine = new Quaternion();
  private baseArm = new Quaternion();
  private home: boolean;
  private yaw = 0;
  private tilt = 0;
  private bow = 0;
  private lift = 0;
  private nextBlink = 2 + Math.random()*4;
  blink = 0;

  constructor(privateActor: Object3D, clips: AnimationClip[], home: boolean) {
    this.home = home;
    this.mixer = new AnimationMixer(privateActor);
    this.sitting = this.mixer.clipAction(clips.find(c=>c.name==="Sitting Idle")!);
    const breathing = clips.find(c => c.name === "Breathing Idle")!;
    this.standing = this.mixer.clipAction(breathing);
    // Layer the chest and shoulder motion from the supplied breathing take
    // over Sitting Idle while preserving the authored hips, legs and hands.
    const chest = breathing.clone();
    chest.name = "Seated breathing";
    chest.tracks = chest.tracks.filter(track => /(?:Spine[012]?|Shoulder)\.quaternion$/.test(track.name));
    this.seatedBreath = this.mixer.clipAction(AnimationUtils.makeClipAdditive(chest));
    this.seatedBreath.setEffectiveWeight(home ? .65 : 0).play();
    this.head = privateActor.getObjectByName("mixamorigHead");
    this.spine = privateActor.getObjectByName("mixamorigSpine2");
    this.arm = privateActor.getObjectByName("mixamorigLeftForeArm");
    if (this.head) this.baseHead.copy(this.head.quaternion);
    if (this.spine) this.baseSpine.copy(this.spine.quaternion);
    if (this.arm) this.baseArm.copy(this.arm.quaternion);
    (home ? this.sitting : this.standing).play();
  }

  update(dt: number, home: boolean, pose: Pose, pointer: number, warm: number, still: boolean) {
    if (home !== this.home) {
      const next = home ? this.sitting : this.standing, old = home ? this.standing : this.sitting;
      if (still) old.stop(); else old.fadeOut(.85);
      next.reset().play();
      if (!still) next.fadeIn(.85);
      this.home = home;
    }
    // Evaluate the clip before applying offsets so rotations never accumulate.
    this.head?.quaternion.copy(this.baseHead);
    this.spine?.quaternion.copy(this.baseSpine);
    this.arm?.quaternion.copy(this.baseArm);
    const targetBreath = home ? .65 : 0;
    this.seatedBreath.setEffectiveWeight(still ? targetBreath :
      MathUtils.damp(this.seatedBreath.getEffectiveWeight(), targetBreath, 5, dt));
    this.mixer.update(still ? 0 : dt);
    if (this.head) this.baseHead.copy(this.head.quaternion);
    if (this.spine) this.baseSpine.copy(this.spine.quaternion);
    if (this.arm) this.baseArm.copy(this.arm.quaternion);
    const blend = still ? 1 : 1-Math.exp(-3*dt);
    this.yaw = MathUtils.lerp(this.yaw, home && !still ? pointer*.16 : 0, blend);
    this.tilt = MathUtils.lerp(this.tilt, pose==="listen" ? .18 : home ? this.yaw*.35 : 0, blend);
    this.bow = MathUtils.lerp(this.bow, pose==="bow" ? .33 : .06*(1-warm), blend);
    this.lift = MathUtils.lerp(this.lift, pose==="memory" ? .65 : 0, blend);
    this.head?.rotateY(this.yaw); this.head?.rotateZ(this.tilt);
    this.head?.rotateX(this.bow); this.spine?.rotateX(this.bow*.6);
    this.arm?.rotateX(-this.lift);
    if (!still && home) {
      this.nextBlink -= dt;
      if (this.nextBlink < 0) this.nextBlink=2.8+Math.random()*4;
      this.blink = this.nextBlink < .24 ? Math.sin(Math.PI*this.nextBlink/.24) : 0;
    } else this.blink=0;
  }

  dispose() { this.mixer.stopAllAction(); this.mixer.uncacheRoot(this.mixer.getRoot()); }
}
