export const dev = process.env.NODE_ENV !== 'production'

/** Сборка ветки dev для preview.pixeltool.pro: без Метрики и рекламы */
export const IS_PREVIEW = process.env.NEXT_PUBLIC_DEPLOY_ENV === 'preview'
