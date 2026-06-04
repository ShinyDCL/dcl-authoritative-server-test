import {
    engine, MeshCollider, MeshRenderer, pointerEventsSystem, Schemas, Transform
} from '@dcl/sdk/ecs';
import { Vector3 } from '@dcl/sdk/math';
import { isServer, registerMessages, syncEntity } from '@dcl/sdk/network';
import { AUTH_SERVER_PEER_ID } from '@dcl/sdk/network/message-bus-sync';
import { Storage } from '@dcl/sdk/server';

// 1. Define messages (shared)
const Messages = {
  increment: Schemas.Map({}),
  stateUpdate: Schemas.Map({
    count: Schemas.Int,
    lastPlayer: Schemas.String
  })
}

// 2. Define a server-only component (shared)
const Counter = engine.defineComponent('Counter', {
  value: Schemas.Int,
  lastPlayer: Schemas.String
})

// 3. Create the room
const room = registerMessages(Messages)

export async function main() {
  if (isServer()) {
    // === SERVER ===

    // Only the server can modify this component
    Counter.validateBeforeChange((v) => v.senderAddress === AUTH_SERVER_PEER_ID)

    // Restore the counter from storage in case the server restarted
    const savedCount = await Storage.get<string>('counter')
    const savedPlayer = await Storage.get<string>('lastPlayer')
    const initialCount = savedCount ? parseInt(savedCount) : 0
    const initialPlayer = savedPlayer ?? 'none'

    const counterEntity = engine.addEntity()
    syncEntity(counterEntity, [Counter.componentId], 1)
    Counter.create(counterEntity, {
      value: initialCount,
      lastPlayer: initialPlayer
    })

    room.onMessage('increment', async (_data, context) => {
      if (!context) return
      const counter = Counter.getMutable(counterEntity)
      counter.value += 1
      counter.lastPlayer = context.from

      // Persist to storage so the value survives server restarts
      await Storage.set('counter', String(counter.value))
      await Storage.set('lastPlayer', counter.lastPlayer)

      room.send('stateUpdate', {
        count: counter.value,
        lastPlayer: context.from
      })
    })
  } else {
    // === CLIENT ===
    const button = engine.addEntity()
    // ... add Transform, MeshRenderer, etc.

    Transform.create(button, { position: Vector3.create(8, 2, 8) })

    MeshRenderer.setBox(button)
    MeshCollider.setBox(button)

    pointerEventsSystem.onPointerDown({ entity: button }, () => {
      room.send('increment', {})
    })

    room.onMessage('stateUpdate', (data) => {
      console.log(`Count: ${data.count} (last click by ${data.lastPlayer})`)
    })
  }
}
