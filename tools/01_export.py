"""Langkah 1: keluarkan setiap struktur daripada fail Blender Z-Anatomy (CC BY-SA 4.0).
Guna: python tools/01_export.py <Startup.blend> <folder_keluar>"""
import bpy,json,re,os,sys,collections,random,numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
SRC,OUT=sys.argv[-2],sys.argv[-1]
bpy.ops.wm.open_mainfile(filepath=SRC,load_ui=False,use_scripts=False)
os.makedirs(OUT,exist_ok=True)
sc=bpy.context.scene
def sysof(o):
    s=[c.name for c in o.users_collection if re.match(r'[1-8]: |9: ',c.name)]
    return int(s[0][0]) if s else 0
objs=[o for o in bpy.data.objects if o.type in('MESH','CURVE') and sysof(o)]
vl=bpy.context.view_layer
def en(lc):
    lc.exclude=False; lc.hide_viewport=False
    for k in lc.children: en(k)
en(vl.layer_collection)
def en2(c):
    c.hide_viewport=False
    for k in c.children: en2(k)
en2(sc.collection)
for o in bpy.data.objects:
    o.hide_viewport=False
    for m in o.modifiers:
        if m.type=='SUBSURF': m.levels=1; m.show_viewport=True
    if o.type=='CURVE':
        o.data.resolution_u=min(o.data.resolution_u,6); o.data.bevel_resolution=min(o.data.bevel_resolution,2)
vl.update()
dg=bpy.context.evaluated_depsgraph_get()
GEO=[];meta=[];off=0;f=open(OUT+'/geo.bin','wb');matn={}
for o in objs:
    if o.type=='MESH' and not o.data.polygons: continue
    if not o.parent or o.name.endswith('.j') or '?' in o.name: continue
    e=o.evaluated_get(dg)
    try: me=e.to_mesh()
    except Exception as x: print('ERR',o.name,x); continue
    if not me or not me.polygons: 
        print('EMPTY',o.name); continue
    me.calc_loop_triangles()
    v=np.empty(len(me.vertices)*3,np.float32); me.vertices.foreach_get('co',v)
    M=np.array(o.matrix_world); v=v.reshape(-1,3)@M[:3,:3].T+M[:3,3]; v=v.astype(np.float32)
    t=np.empty(len(me.loop_triangles)*3,np.int32); me.loop_triangles.foreach_get('vertices',t); t=t.reshape(-1,3)
    if np.linalg.det(M[:3,:3])<0: t=t[:,::-1]
    mi=np.empty(len(me.loop_triangles),np.int32); me.loop_triangles.foreach_get('material_index',mi)
    names=[(m.name if m else '') for m in e.data.materials] or ['']
    ids=[matn.setdefault(n,len(matn)) for n in names]
    mi=np.array(ids,np.int32)[np.clip(mi,0,len(ids)-1)]
    path=[];p=o.parent
    while p and len(path)<20: path.append(p.name);p=p.parent
    v=np.stack([v[:,0],v[:,2],-v[:,1]],1).astype(np.float32); GEO.append((v,t))
    f.write(v.tobytes());f.write(t.astype(np.int32).tobytes());f.write(mi.tobytes())
    meta.append(dict(n=o.name,sys=sysof(o),nv=len(v),nt=len(t),off=off,path=path,col=[c.name for c in o.users_collection],type=o.type,desc=(bpy.data.texts.get(re.sub(r'\.(\w+)$','',o.name)) or type('x',(),{'as_string':lambda s:''})()).as_string()[:3000]))
    off+=v.nbytes+t.nbytes+mi.nbytes
    e.to_mesh_clear()
f.close()

# --- Kedalaman: berapa banyak struktur lain menutupi sesuatu bahagian (untuk "buka lapisan") ---
random.seed(7)
DIRS=[]
for k in range(14):
    y=1-2*(k+.5)/14; r=(1-y*y)**.5; a=k*2.399963
    DIRS.append(Vector((r*np.cos(a),y,r*np.sin(a))))
def depth(idx,key,npts=28,maxhit=14):
    V=[];F=[];own=[];b=0
    for i in idx:
        v,t=GEO[i]; V.append(v);F.append(t+b);own+= [i]*len(t);b+=len(v)
    V=np.concatenate(V);F=np.concatenate(F)
    tree=BVHTree.FromPolygons(V.tolist(),F.tolist())
    for i in idx:
        v,t=GEO[i]; res=[]
        for _ in range(npts):
            p=v[t[random.randrange(len(t))]].mean(0); best=99
            for d in DIRS:
                o=Vector(p.tolist())+d*2e-4; seen=set()
                for h in range(maxhit):
                    loc,n,fi,dist=tree.ray_cast(o,d)
                    if loc is None: break
                    if own[fi]!=i: seen.add(own[fi])
                    if len(seen)>=best: break
                    o=loc+d*1e-4
                best=min(best,len(seen))
                if best==0: break
            res.append(best)
        meta[i][key]=round(float(np.mean(res)),3)
base=lambda n:re.sub(r'\.(r|l|g)$','',n)
def under(m,*names): return any(base(x) in names for x in [m['n']]+m['path'])
mus=[i for i,m in enumerate(meta) if m['sys']==4 and not any(c in('Fascia','Bursae','Tendon sheaths') for c in m['col'])]
depth(mus,'d')
VIEWS=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'views.json')))
for vid,q in VIEWS.items():
    idx=[i for i,m in enumerate(meta) if (under(m,*q.get('under',[])) or base(m['n']) in q.get('names',[]) or any(re.search(r,m['n']) for r in q.get('re',[]))) and not under(m,*q.get('not',[])) and not any(re.search(r,m['n']) for r in q.get('notre',[])) and m['sys'] in q.get('sys',[1,3,4,5,6,7,8]) and (not q.get('side') or not re.search(r'\.[a-z0-9]*'+('l' if q['side']=='r' else 'r')+'$',m['n']))]
    if 'box' in q:
        B=q['box'];idx=[i for i in idx if all(B[k]<=float((GEO[i][0].min(0)[k]+GEO[i][0].max(0)[k])/2)<=B[k+3] for k in range(3)) and max(np.ptp(GEO[i][0],0))<q.get('max',9)]
    print('VIEW',vid,len(idx)); K='v_'+vid
    if idx: depth(idx,K,20)
def rig():
    """paksi siku & lutut daripada hujung humerus/femur"""
    R={}
    for nm,b in(('ul','Humerus'),('ll','Femur')):
        for s in 'lr':
            i=[k for k,m in enumerate(meta) if m['n']==f'{b}.{s}' and m['sys']==1][0]; v=GEO[i][0]; lo=v[v[:,1]<v[:,1].min()+(.03 if nm=='ul' else .045)]
            c=(lo.min(0)+lo.max(0))/2; u=np.linalg.svd(lo-lo.mean(0),full_matrices=False)[2][0]; u=u*np.sign(u[0])
            top=v[v[:,1]>v[:,1].max()-.03].mean(0)
            j=[k for k,m in enumerate(meta) if m['n']==('Radius' if nm=='ul' else 'Tibia')+'.'+s and m['sys']==1][0]; w=GEO[j][0]; end=w[w[:,1]<w[:,1].min()+.02].mean(0)
            a=(end-c)/np.linalg.norm(end-c)
            R[nm+s]=dict(p=c.round(5).tolist(),u=u.round(5).tolist(),a=a.round(5).tolist())
    return R
def mc(m):
    c=list(m.diffuse_color)
    if m.node_tree:
        for n in m.node_tree.nodes:
            if n.type=='BSDF_PRINCIPLED' and not n.inputs['Base Color'].is_linked: c=list(n.inputs['Base Color'].default_value)
    return [c,list(m.diffuse_color)]
json.dump(dict(rig=rig(),parts=meta,mats=matn,colors={m.name:mc(m) for m in bpy.data.materials}),open(OUT+'/meta.json','w'))
import collections
print(len(meta),off/1e6,'MB'); T=collections.Counter()
for m in meta:T[m['sys']]+=m['nt']
print(T)
