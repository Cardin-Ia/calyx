declare module 'occt-import-js' {
  type RGB = [number, number, number]
  type Result = {
    success: boolean
    meshes: {
      name: string
      color?: RGB
      brep_faces: { first: number; last: number; color: RGB | null }[]
      attributes: { position: { array: number[] }; normal?: { array: number[] } }
      index: { array: number[] }
    }[]
  }
  type Read = (data: Uint8Array, options: object | null) => Result
  export default function start(options?: {
    locateFile?: (path: string) => string
  }): Promise<{ ReadStepFile: Read; ReadIgesFile: Read; ReadBrepFile: Read }>
}
declare module 'three/addons/libs/meshopt_simplifier.module.js' {
  type Result = [Uint32Array, number]
  export const MeshoptSimplifier: {
    ready: Promise<void>
    simplify(index: Uint32Array, position: Float32Array, stride: number, target: number, error: number): Result
    simplifySloppy(index: Uint32Array, position: Float32Array, stride: number, lock: null, target: number, error: number): Result
  }
}
