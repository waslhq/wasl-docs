import {readFile, writeFile, mkdir, realpath} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {parse, stringify} from 'yaml';
import {createHash} from 'node:crypto';

const root = new URL('../', import.meta.url);
const text = path => readFile(new URL(path, root), 'utf8');
export const definitions = [
  {id:'http-greeting', page:'build/flow-js', heading:'Validate input and return a useful response', method:'POST', path:'/docs-examples/greeting',
    cases:[{name:'normal',body:{name:' Ada '},status:200,expected:{message:'Hello, Ada',correlationId:'docs-example'}},{name:'invalid',body:{name:42},status:400,expected:{error:'name must be a non-empty string of at most 80 characters'}}]},
  {id:'jdbc-orders', page:'plugins/jdbc', heading:'Query rows with bound parameters', plugin:'wasl-jdbc', method:'GET', path:'/docs-examples/orders',
    cases:[{name:'normal',query:{status:'OPEN',limit:'2'},rows:[{id:101,status:'OPEN'}],status:200,expected:{count:1,data:[{id:101,status:'OPEN'}]}},{name:'empty',query:{status:'OPEN'},rows:[],status:200,expected:{count:0,data:[]}},{name:'invalid',query:{limit:'0'},status:400},{name:'outage',query:{},failure:'Database unavailable',throws:'Database unavailable'}]},
  {id:'kafka-event', page:'plugins/kafka', heading:'Publish a keyed JSON event', plugin:'wasl-kafka', method:'POST', path:'/docs-examples/events',
    cases:[{name:'acknowledged',body:{orderId:101,eventId:'docs-event-101'},attributes:{status:'ACK',topic:'wasl.docs.orders',partition:0,offset:42},status:200,expected:{eventId:'docs-event-101',topic:'wasl.docs.orders',partition:0,offset:42}},{name:'invalid',body:{orderId:101},status:400},{name:'outage',body:{orderId:101,eventId:'docs-event-101'},failure:'Broker unavailable',throws:'Broker unavailable'}]},
  {id:'redis-store', page:'plugins/redis', heading:'Store a JSON document', plugin:'wasl-redis', method:'POST', path:'/docs-examples/cache',
    cases:[{name:'stored',body:{orderId:101,status:'OPEN'},attributes:{stored:true},status:200,expected:{stored:true,orderId:101}},{name:'invalid',body:{orderId:-1},status:400},{name:'outage',body:{orderId:101,status:'OPEN'},failure:'Cache unavailable',throws:'Cache unavailable'}]},
  {id:'canvas-customer', page:'build/flow-canvas', method:'POST', path:'/docs-examples/customer',
    cases:[{name:'normal',body:{customerId:'C-42',name:' Sara ',country:'sa'},status:200,expected:{externalId:'C-42',displayName:'Sara',countryCode:'SA'}}]}
];
export function firstCode(source, heading, language) {
  const section = heading ? source.slice(source.indexOf(`## ${heading}\n`)) : source;
  const match = section.match(new RegExp('```'+language+'\\n([\\s\\S]*?)```'));
  if (!match) throw new Error(`Missing source example: ${heading}`);
  return match[1].trim();
}
export async function exampleFiles(definition) {
  const source = await text(`${definition.page}.mdx`);
  const flow = definition.id.startsWith('canvas') ? parse(firstCode(source,'A complete first plan','yaml')) : {
    name:definition.id, version:'3.0', trigger:'api', scriptRef:`scripts/${definition.id}.js`,
    ...(definition.plugin ? {adapters:{[definition.plugin]:{id:definition.plugin}}} : {})
  };
  const files = new Map([
    ['bundle.yaml',stringify({name:`docs-${definition.id}`,version:'1.0',basePath:''})],
    [`apis/${definition.id}.yaml`,stringify({name:definition.id,method:definition.method,path:definition.path,flowRef:`${definition.id}.flow.yaml`})],
    [`flows/${definition.id}.flow.yaml`,stringify(flow)]
  ]);
  if (!definition.id.startsWith('canvas')) files.set(`resources/scripts/${definition.id}.js`, firstCode(source,definition.heading,'javascript')+'\n');
  return files;
}
// Small deterministic stored ZIP writer: no compression, third-party packager, or shell dependency.
function crc32(data) {let crc=0xffffffff; for (const byte of data) {crc^=byte; for(let i=0;i<8;i++) crc=(crc>>>1)^((crc&1)?0xedb88320:0);} return (crc^0xffffffff)>>>0;}
export function zip(files) {
  const locals=[], directory=[]; let offset=0;
  for(const [path,content] of [...files].sort(([a],[b])=>a.localeCompare(b))) {
    const name=Buffer.from(path), data=Buffer.from(content), crc=crc32(data);
    const local=Buffer.alloc(30); local.writeUInt32LE(0x04034b50); local.writeUInt16LE(20,4); local.writeUInt16LE(0x800,6); local.writeUInt16LE(33,12);
    local.writeUInt32LE(crc,14); local.writeUInt32LE(data.length,18); local.writeUInt32LE(data.length,22); local.writeUInt16LE(name.length,26);
    locals.push(local,name,data);
    const central=Buffer.alloc(46); central.writeUInt32LE(0x02014b50); central.writeUInt16LE(20,4); central.writeUInt16LE(20,6); central.writeUInt16LE(0x800,8); central.writeUInt16LE(33,14);
    central.writeUInt32LE(crc,16); central.writeUInt32LE(data.length,20); central.writeUInt32LE(data.length,24); central.writeUInt16LE(name.length,28); central.writeUInt32LE(offset,42);
    directory.push(central,name); offset+=local.length+name.length+data.length;
  }
  const central=Buffer.concat(directory), end=Buffer.alloc(22); end.writeUInt32LE(0x06054b50);end.writeUInt16LE(files.size,8);end.writeUInt16LE(files.size,10);end.writeUInt32LE(central.length,12);end.writeUInt32LE(offset,16);
  return Buffer.concat([...locals,central,end]);
}
export async function projectFiles(definition, bundle) {
const project=new Map([...bundle].map(([name,value])=>[`bundle/${name}`,value]));
  project.set('fixtures.json',JSON.stringify(definition.cases,null,2)+'\n');
  project.set('README.md',`# ${definition.id}\n\nGuide: /${definition.page}\n\n1. Start Wasl Studio and API Gateway; select an isolated tenant/fleet.\n2. ${definition.plugin ? `Install ${definition.plugin}; apply fleet-config.json after replacing placeholders and resolving secrets privately. Follow the linked guide for backend setup and permissions.` : 'No external connector is required.'}\n3. Import the separate ${definition.id}-bundle.zip through Studio bundle import. It contains only bundle assets, not fleet credentials.\n4. In an editable Draft review the API, attach an auth.apikey policy at proxy.request, and test the Flow directly. Direct tests bypass the API auth chain.\n5. Preflight and deploy the reviewed revision, publish a Product/Plan, subscribe a test App, and load its key privately.\n6. Invoke ${definition.method} ${definition.path} at your tenant/fleet gateway URL. Use fixtures.json for input and expected behavior, not as real backend data.\n7. Inspect fresh traces and confirm missing credentials are rejected.\n8. Undeploy the disposable example and remove only its own test rows/events/keys as described in the guide.\n\nFixture tests use simulated connectors; they do not qualify live drivers, TLS, fleet reachability, or permissions. Kafka retries can duplicate events. Canvas remains Preview; the normalization plan does not enforce required fields until you add a Check.\n`);
  if(definition.plugin) {
    const guide=await text(`${definition.page}.mdx`);project.set('fleet-config.json',firstCode(guide,null,'json')+'\n');
    if(definition.plugin==='wasl-jdbc') project.set('setup.sql',firstCode(guide,null,'sql')+'\n');
  }
  return project;
}

async function main() {
  await mkdir(new URL('examples/downloads/', root),{recursive:true});
  const manifest=[];
  for(const definition of definitions) {
    const bundle=await exampleFiles(definition), project=await projectFiles(definition,bundle);
    for(const [kind,files] of [['bundle',bundle],['project',project]]) {
      const data=zip(files), path=`examples/downloads/${definition.id}-${kind}.zip`;
      await writeFile(new URL(path,root),data);manifest.push({id:definition.id,kind,path,sha256:createHash('sha256').update(data).digest('hex')});
    }
  }
  await writeFile(new URL('examples/downloads/manifest.json',root),JSON.stringify(manifest,null,2)+'\n');
  console.log(`Packaged ${definitions.length} deterministic example bundles and projects.`);
}
if(process.argv[1] && await realpath(process.argv[1])===fileURLToPath(import.meta.url)) await main();
