# Blog MCP Server

MCP (Model Context Protocol) Server สำหรับจัดการ Blog ผ่าน Claude Desktop

## 15 Tools ครบชุด

### 🔓 Public (ไม่ต้อง Login)
| Tool | คำอธิบาย |
|------|---------|
| `search_posts` | ค้นหาบทความด้วย keyword |
| `get_post` | อ่านบทความเต็มจาก slug |
| `get_tags` | ดู tags ทั้งหมด + จำนวน |
| `get_categories` | ดูหมวดหมู่ทั้งหมด + จำนวน |
| `search_by_tag` | ค้นหาบทความตาม tag |

### 🔐 Admin (ต้อง JWT)
| Tool | คำอธิบาย |
|------|---------|
| `list_all_posts` | ดูรายการทั้งหมด (รวม drafts) |
| `list_drafts` | ดูร่างที่ยังไม่ publish |
| `get_recent_posts` | ดูบทความล่าสุด N วัน |
| `get_popular_posts` | ดูบทความยอดนิยม (views) |
| `create_post` | สร้างบทความใหม่ |
| `update_post` | แก้ไขบทความ (by ID) |
| `update_post_by_slug` | แก้ไขบทความ (by slug) |
| `delete_post` | ลบบทความ |
| `toggle_publish` | publish/unpublish |
| `get_stats` | ดูสถิติ blog |

## Setup

### 1. Build
```bash
cd packages/mcp
pnpm install
pnpm run build
```

### 2. Claude Desktop Config

**แบบที่ 1: ใส่ JWT Token ล่วงหน้า (แนะนำ)**
```bash
# Login ผ่าน API ก่อนเพื่อเอา token
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin"}'
# ได้ token มาใส่ใน env
```

```json
{
  "mcpServers": {
    "blog": {
      "command": "node",
      "args": ["E:\\D\\re-learn\\blog-api\\packages\\mcp\\dist\\server.js"],
      "env": {
        "API_URL": "http://localhost:5000",
        "JWT_TOKEN": "eyJhbGciOiJIUzI1NiIs..."
      }
    }
  }
}
```

**แบบที่ 2: ไม่ใส่ token (ใช้ได้แค่ public tools)**
```json
{
  "mcpServers": {
    "blog": {
      "command": "node",
      "args": [".../dist/server.js"],
      "env": { "API_URL": "http://localhost:5000" }
    }
  }
}
```

## ตัวอย่างใช้งาน

```
# Public
"หาบทความเกี่ยวกับ React"
→ search_posts({ query: "React" })

"อ่านบทความ hello-world"
→ get_post({ slug: "hello-world" })

"มี tags อะไรบ้าง"
→ get_tags()

"หาบทความที่มี tag typescript"
→ search_by_tag({ tag: "typescript" })

# Admin (ต้องมี JWT)
"ดูสถิติ blog"
→ get_stats()

"สร้างบทความใหม่"
→ create_post({ title: "TypeScript Tips", content: "..." })

"แก้ไขบทความ hello-world"
→ update_post_by_slug({ slug: "hello-world", title: "New Title" })

"ลบบทความ"
→ delete_post({ id: "..." })
```

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `API_URL` | `http://localhost:5000` | Express API URL |
| `JWT_TOKEN` | - | JWT token สำหรับ admin tools |
