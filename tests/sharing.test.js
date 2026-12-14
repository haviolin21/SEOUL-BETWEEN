import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

const read=path=>readFileSync(new URL('../dist/'+path,import.meta.url))
test('A crawler without JavaScript sees the public First Train cover and its actual JPEG dimensions',()=>{
  const head=read('index.html').toString().split('</head>')[0]
  const tags=Object.fromEntries([...head.matchAll(/<meta (?:property|name)="([^"]+)" content="([^"]+)"/g)].map(m=>m.slice(1)))
  const url='https://seoul-between.yuntaek-ha.workers.dev/'
  assert.equal(tags['og:url'],url)
  assert.match(tags['og:title'],/첫차가 지나가면/)
  assert.equal(tags['twitter:card'],'summary_large_image')
  for(const key of ['image','image:alt','title','description']){
    assert.ok(tags['og:'+key])
    assert.equal(tags['og:'+key],tags['twitter:'+key])
  }
  assert.equal(tags['og:image'],url+'assets/first-train.jpg')
  assert.equal(tags['og:image:secure_url'],tags['og:image'])
  assert.equal(tags['og:image:type'],'image/jpeg')
  const jpeg=read('assets/first-train.jpg')
  assert.equal(jpeg.readUInt16BE(0),0xffd8)
  let p=2
  while(![0xffc0,0xffc2].includes(jpeg.readUInt16BE(p)))p+=2+jpeg.readUInt16BE(p+2)
  const size=[jpeg.readUInt16BE(p+7),jpeg.readUInt16BE(p+5)]
  assert.deepEqual(size,[1200,630])
  assert.deepEqual(size,[Number(tags['og:image:width']),Number(tags['og:image:height'])])
})

test('The facade and underbody maps match the pixel coordinates used for the material cuts',()=>{
  for(const [name,w,h] of [['workrooms',1774,887],['motorpool',1254,1254]]){
    const data=read('assets/'+name+'.webp')
    assert.equal(data.toString('ascii',8,16),'WEBPVP8 ')
    assert.deepEqual([data.readUInt16LE(26),data.readUInt16LE(28)],[w,h])
  }
})
