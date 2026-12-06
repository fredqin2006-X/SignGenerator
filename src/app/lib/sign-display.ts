import type {
  Sign,
} from './types'

export function signTitle(sign: Sign) {
  let defaultName: string
  switch (sign.template) {
    case 'direction-guidance':
      defaultName = '分向指路标志'
      break
    case 'road-fork-preview':
      defaultName = '道路分岔预告'
      break
    case 'two-lane-interchange-exit':
      defaultName = '2车道立交枢纽出口'
      break
    case 'standard-exit-sign':
      defaultName = '国标出口标识'
      break
    case 'ordinary-road-exit':
      defaultName = '普通道路出口'
      break
    case 'dual-exit-interchange-preview':
      defaultName = '双出口枢纽式互通立体交叉出口预告'
      break
    case 'dual-direction-exit-preview':
      defaultName = '双向出口预告'
      break
    case 'urban-expressway-exit-preview':
      defaultName = '无编号城市快速路出口预告'
      break
    case 'urban-expressway-entrance-preview':
      defaultName = '无编号城市快速路入口预告'
      break
    case 'urban-expressway-road-name':
      defaultName = '无编号快速路道路标识'
      break
    case 'urban-road-name':
      defaultName = '城市道路名称标识'
      break
    case 'entrance-preview-two-directions':
      defaultName = '入口预告-2方向'
      break
    case 'intersection-guidance':
      defaultName = '交叉路口指路标志'
      break
    case 'crossroads-guidance':
      defaultName = '十字路口图形式'
      break
    case 'roundabout-guidance':
      defaultName = '环岛图形式'
      break
    case 'destination-distance':
      defaultName = '地点距离标识'
      break
    case 'ordinary-road':
      defaultName = '普通道路名称标识'
      break
    case 'free-mode':
      defaultName = '自由标志'
      break
    default:
      defaultName = '高速道路名称标识'
      break
  }
  return sign.name || defaultName
}
