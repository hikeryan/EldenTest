import * as T from 'three';
export function buildStructures(scene,h){
 const sites=[[-34,-32,19],[65,-85,23],[-85,95,28],[100,65,12],[-48,-145,12],[32,160,12]]; const walls=[]; const batches=new Map(); const dummy=new T.Object3D();
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=512;const c=canvas.getContext('2d');let seed=928;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 c.fillStyle='#45443e';c.fillRect(0,0,512,512);for(let j=0;j<16;j++)for(let i=-1;i<8;i++){let x=i*74+(j%2)*37,y=j*32;let v=115+rand()*45|0;c.fillStyle=`rgb(${v},${v-4},${v-12})`;c.fillRect(x+2,y+2,70,28);for(let k=0;k<100;k++){c.fillStyle=rand()<.5?'#ffffff12':'#00000018';c.fillRect(x+3+rand()*65,y+3+rand()*24,2+rand()*5,2);}}const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;
 const mats={stone:new T.MeshStandardMaterial({map:tex,roughness:1}),wood:new T.MeshStandardMaterial({color:0x514333,roughness:1}),roof:new T.MeshStandardMaterial({color:0x514d47,roughness:.95}),trim:new T.MeshStandardMaterial({color:0x918a78,roughness:1})};
 function box(x,y,z,w,H,d,mat='stone',solid=false,rx=0){const key=[w,H,d,mat].join(':');if(!batches.has(key))batches.set(key,{g:new T.BoxGeometry(w,H,d),mat:mats[mat],a:[]});batches.get(key).a.push([x,y,z,rx]);if(solid)walls.push([x-w/2,x+w/2,z-d/2,z+d/2]);}
 function building(x,z,w,d,H,roof=true){let y=h(x,z);let base=y-2;let height=H+2;box(x-w/2,base+height/2,z,.65,height,d,'stone',true);box(x+w/2,base+height/2,z,.65,height,d,'stone',true);box(x,base+height/2,z-d/2,w,height,.65,'stone',true);let side=(w-2)/2;for(let s of [-1,1])box(x+s*(1+side/2),base+height/2,z+d/2,side,height,.65,'stone',true);box(x,y+H-.5,z+d/2,2,1,.7,'trim');if(roof){let a=.48;let span=w/2/Math.cos(a);for(let s of [-1,1]){ // roof planes slope along x, use individual mesh
 const m=new T.Mesh(new T.BoxGeometry(span+.5,.24,d+1),mats.roof);m.position.set(x+s*w/4,y+H+w/4*Math.tan(a),z);m.rotation.z=-s*a;scene.add(m);}}}
 // village, chapel, castle courtyard, two ruined towers and a ruined hall
 building(-40,-32,8,10,4);building(-28,-35,7,9,4);building(-37,-20,9,8,4.5);
 building(65,-85,12,19,7);building(65,-97,5,5,12,false);
 const [cx,cz]=[-85,95],cy=h(cx,cz);for(let s of [-1,1]){box(cx+s*18,cy+2,cz,1.4,10,36,'stone',true);box(cx+s*10,cy+2,cz+18,16,10,1.4,'stone',true);for(let i=0;i<12;i++)box(cx+s*18,cy+7.5,cz-16+i*3,1.6,1.5,1.6,'trim');}box(cx,cy+2,cz-18,36,10,1.4,'stone',true);for(let i=0;i<12;i++)box(cx-16+i*3,cy+7.5,cz-18,1.6,1.5,1.6,'trim');for(let a of [-1,1])for(let b of [-1,1])building(cx+a*18,cz+b*18,6,6,13,false);
 building(100,65,7,7,10,false);building(-48,-145,7,7,8,false);building(32,160,14,9,3,false);
 for(const {g,mat,a} of batches.values()){const m=new T.InstancedMesh(g,mat,a.length);a.forEach(([x,y,z,rx],i)=>{dummy.position.set(x,y,z);dummy.rotation.set(rx,0,0);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix)});m.computeBoundingSphere();scene.add(m);}
 return {clear:(x,z)=>!sites.some(([a,b,r])=>Math.hypot(x-a,z-b)<r),blocked:(x,z)=>walls.some(([a,b,c,d])=>x>a-.35&&x<b+.35&&z>c-.35&&z<d+.35)};
}
