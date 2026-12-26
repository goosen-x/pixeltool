# Сайт уже собран на машине GitHub (.github/workflows/deploy.yml), сюда попадает
# только готовое. Локально: pnpm build && docker build .
# Система здесь та же, что у машины сборки (glibc, не Alpine): бинарник sharp для
# картинок приезжает вместе с .next/standalone и под musl не запустится.
FROM node:24-bookworm-slim
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

RUN groupadd --system --gid 1001 nodejs \
	&& useradd --system --uid 1001 --gid nodejs nextjs

# Сначала то, что меняется редко: неизменившийся слой сервер второй раз не скачивает
COPY public ./public
COPY --chown=nextjs:nodejs .next/standalone ./
COPY --chown=nextjs:nodejs .next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME=0.0.0.0

CMD ["node", "server.js"]
