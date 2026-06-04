# SDK7 Authoritative server test scene

### Steps completed

1. Create a new project in empty folder

```
npx @dcl/sdk-commands init
```

2. Install the auth-server SDK version

```
npm install @dcl/sdk@auth-server
npm install @dcl/js-runtime@auth-server
```

3. Copy-paste complete example from docs (https://docs.decentraland.org/creator/scenes-sdk7/networking/authoritative-servers#complete-example) in index.ts file.

### Result

Headless server fails to start with error:

```
BJS - [17:59:06]: Babylon.js v6.4.1 - Null engine
❌ Failed to start: secp256k1.getPublicKey is not a function
```
