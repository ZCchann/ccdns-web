FROM node:23-alpine3.20 AS builder

WORKDIR /app

# 复制 package.json 和 package-lock.json
COPY package.json package-lock.json ./

# 安装依赖（使用 npm ci 确保版本一致）
RUN npm ci --frozen-lockfile

# 复制项目文件
COPY . .

# 运行 Vite 进行构建
RUN npm run build

# ====== 阶段 2：使用 Nginx 部署 ======
FROM nginx:1.31.10-perl

# 删除默认配置
RUN rm -rf /etc/nginx/conf.d/default.conf

# 复制 Nginx 配置文件
COPY nginx/nginx.conf /etc/nginx/conf.d/default.conf

# 复制 Vue3 构建产物到 Nginx 静态目录
COPY --from=builder /app/dist /usr/share/nginx/html

# 暴露 80 端口
EXPOSE 80

# 启动 Nginx
CMD ["nginx", "-g", "daemon off;"]