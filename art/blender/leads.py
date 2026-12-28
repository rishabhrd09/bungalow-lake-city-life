"""Additional fields in the two brothers' bind space. Y up, face down -Z."""
import numpy as np
import math

def cut_shirt(hero,high,kit,cloth,extract,join,key,young):
    shirt=extract(hero,high,'shirt.shirt')
    # Retain the articulated hips and lower body of each everyday outfit.
    trousers=extract(kit,cloth,key,lambda x,y,z:y<.972)
    # The source outfit includes a shirt tail behind the jeans. Tuck the
    # hidden edge under the new hem on both sides of the pelvis.
    for i,(x,y,z) in enumerate(trousers[0]):
        under=max(0,min(1,(y-.855)/.082))
        trousers[0][i]=(x*(1-.14*under),y,(z+.018)*(1-.27*under)-.018)
    for i,(x,y,z) in enumerate(shirt[0]):
        side=math.copysign(1,x)
        sleeve=abs(x)>.153 and y>1.244
        # Underarm compression fans into the side seam. Let the hem ripple
        # across the hips. No sliding, even in a long stride.
        if sleeve:
            gain=math.exp(-((y-1.312)/.073)**2)
            ripple=.0031*gain*math.sin(178*y+side*23*z+38*abs(x))
            # Turned sleeve with two narrow folds and a soft rolled hem.
            hem=1.266+.013*(z+.026)+side*.0015
            ring=.0033*math.exp(-((y-hem)/.0044)**2)+.0018*math.exp(-((y-hem-.024)/.005)**2)
            x+=(x-side*.202)*ring*17
            z+=(z+.016)*ring*18
            if not young:
                blend=max(0,min(1,(1.39-y)/.124))
                y-=.084*blend**2
            x+=side*ripple+(x-side*.202)*.055
            z+=(z+.016)*.061
            z+=ripple
        else:
            at_hip=math.exp(-((y-.982)/.135)**2)
            along=y+.42*abs(x)+.016*math.cos(31*x)
            pleat=math.sin(133*along)+.39*math.sin(221*along+.31)
            crease=math.sin(95*x+12*y+math.sin(12*y+2.8*x))
            drape=at_hip*pleat*.0042+crease*.0023*math.exp(-((y-1.125)/.236)**2)
            # Fabric pulled across the sternum and tucked under the arm.
            fan=math.exp(-((abs(x)-.123)/.048)**2-((y-1.285)/.104)**2)
            ridges=math.sin(151*(y-.39*abs(x))+.88*math.sin(26*x+y*21))
            drape+=.0032*fan*ridges+.0011*math.sin(70*x+4*y)*math.exp(-((y-1.235)/.171)**2)
            if z<-.03:
                # Double-layer placket rolls over its two seams.
                drape+=.0032*math.exp(-(x/.015)**6)+.0013*math.exp(-((abs(x)-.014)/.003)**2)
            z+=(1 if z>0 else -1)*drape
            if y<1.058:
                x*=1+.048*at_hip
                z*=1+.058*at_hip
                y+=.013*math.cos(x*16.8)*max(0,(1-y)*9)
        shirt[0][i]=(x,y,z)
    # The collar is a separate folded panel, weighted to the same upper
    # spine as the yoke. Two mirrored halves meet under the placket.
    vs=[];tri=[];masks=[]
    def patch(rows,shade):
        start=len(vs)
        for k,row in enumerate(rows):
            for l,p in enumerate(row):
                j=len(vs);vs.append(p);masks.append(shade)
                if k and l:
                    m=len(row)
                    tri.extend([[j-m-1,j-m,j],[j-m-1,j,j-1]])
    for s in [-1,1]:
        # Underside, outer collar and turned-down tip.
        for lift in [0,.0022]:
            guides=[[(s*.005,1.486,-.103-lift),(s*.029,1.521,-.092-lift),(s*.073,1.537,-.058-lift),(s*.076,1.536,-.007-lift),(s*.062,1.544,.031-lift),(0,1.551,.052-lift)],
                   [(s*.009,1.472,-.118-lift),(s*.042,1.479,-.118-lift),(s*.083,1.507,-.087-lift),(s*.090,1.514,-.022-lift),(s*.076,1.518,.040-lift),(0,1.521,.059-lift)],
                   [(s*.014,1.461,-.127-lift),(s*(.065 if young else .074),1.428,-.137-lift),(s*.094,1.483,-.105-lift),(s*.099,1.502,-.028-lift),(s*.079,1.503,.054-lift),(0,1.505,.065-lift)]]
            # Rounded fold. The underside wraps round the outer edge so
            # the shirt reads as thick cotton even when viewed side-on.
            def curve(a,u):
                f=u*(len(a)-1)
                j=min(len(a)-2,int(f))
                v=f-j
                A,B,C,D=a[max(0,j-1)],a[j],a[j+1],a[min(len(a)-1,j+2)]
                return B+.5*v*(C-A+v*(2*A-5*B+4*C-D+v*(3*(B-C)+D-A)))
            grid=[]
            for v in np.linspace(0,1,9):
                row=[]
                for u in np.linspace(0,1,29):
                    x,y,z=curve(np.array([curve(np.array(a),u) for a in guides]),v)
                    # Ease open the neck, keep the collar points tucked down.
                    x+=s*(.006 if young else .009)*math.exp(-(u/.19)**2)*(1-.69*v)
                    y-=.007*v*math.exp(-((u-.18)/.18)**2)
                    z-=(.008*math.sin(math.pi*v)+.0024)*max(0,1-u*2.6)
                    # Bring the collar stand flush to the nape. A facing curves
                    # inward to hide the hollow back when the head turns.
                    snug=max(0,min(1,(u-.25)*4))*(1-v)**2
                    x*=1-(.22 if young else .135)*snug
                    y-=.009*snug
                    z-=.008*snug
                    row.append((x,y,z))
                grid.append(row)
            patch(grid,[.43,.27,.025,1] if not lift else [.985,.006,.16,1])
            if lift:
                inside=[(.79*x,y-.016,.82*z) for x,y,z in grid[0]]
                patch([inside,grid[0]],[.52,.18,.041,1])
                patch([underside[-1],grid[-1]],[.6,.25,.035,1])
                patch([[a[0] for a in underside],[a[0] for a in grid]],[.54,.21,.03,1])
            else:underside=grid
    n=len(vs)
    collar=[np.array(vs),np.zeros((n,2)),np.tile([255,0,0,0],(n,1)),np.tile([3,0,0,0],(n,1)),np.array(masks),np.array(tri)]
    # assign fresh, writable mask data to high-resolution mesh
    shirt[4]=np.tile([1.,0,0,1],(len(shirt[0]),1))
    trousers[4][:,:3]=[0.,1.,0.]
    return join(shirt,trousers,collar)

def features(x,y,z,child,skin):
    if y<1.472:return x,y,z
    def gauss(u,v,rx,ry):
        return math.exp(-((abs(x)-u)/rx)**2-((y-v)/ry)**2)
    front=max(0,min(1,(-z-.071)/.057))
    if front and skin:
        # Vary the jaw angle, lower lip roll, cheek height, supratarsal
        # crease, brow ridge, nostril wings and the bridge independently.
        arc=gauss(.045,1.628,.023,.022)
        angle=gauss(.048,1.583,.021,.024)
        chin=gauss(.009,1.561,.024,.015)
        wing=gauss(.012,1.623,.005,.006)
        lip=gauss(.007,1.592,.017,.0043)
        x+=math.copysign(front*((.0027 if child else .001)*arc+(.0009 if child else .0031)*angle),x)
        z+=front*(-arc*(.0029 if child else .0018)-chin*(.0008 if child else .004)
                  -.00185*wing-.00215*lip
                  -.0016*gauss(.007,1.602,.006,.004)
                  -.0015*gauss(.011,1.616,.007,.005)
                  +.00145*gauss(.024,1.615,.004,.016)
                  +.0011*gauss(.03,1.651,.023,.005)+.0009*gauss(.011,1.585,.021,.003)
                  -.0027*gauss(.03,1.685,.025,.008)+.0011*gauss(.029,1.676,.018,.0024)
                  -.0026*gauss(.003,1.633,.009,.016)+.0021*gauss(.009,1.620,.004,.003)
                  -.0017*gauss(.018,1.604,.013,.01)+.0013*gauss(.025,1.598,.004,.006))
        if child:y+=.003*gauss(.012,1.566,.049,.021)
        else:y-=.0022*chin
    return x,y,z
