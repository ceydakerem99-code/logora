import type { RootState } from '@react-three/fiber/native';

/** Required for textures / GLB on React Native OpenGL */
export function setupGlContext(state: RootState) {
  const _gl = state.gl.getContext();
  const pixelStorei = _gl.pixelStorei.bind(_gl);
  _gl.pixelStorei = (...args: Parameters<typeof pixelStorei>) => {
    const [parameter] = args;
    switch (parameter) {
      case _gl.UNPACK_FLIP_Y_WEBGL:
        return pixelStorei(...args);
      default:
        return pixelStorei(...args);
    }
  };
}
