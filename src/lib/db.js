import { createClient } from "@libsql/client";

const client = createClient({
  url: "file:greendesk.db",
});

class PreparedStatement {
  constructor(sql) {
    this.sql = sql;
    this.params = [];
  }

  bind(...values) {
    this.params = values;
    return this;
  }

  async all() {
    const res = await client.execute({
      sql: this.sql,
      args: this.params,
    });
    return { results: res.rows };
  }

  async run() {
    await client.execute({
      sql: this.sql,
      args: this.params,
    });
    return { success: true };
  }

  async first() {
    const res = await client.execute({
      sql: this.sql,
      args: this.params,
    });
    return res.rows[0] || null;
  }
}

export const db = {
  prepare(sql) {
    return new PreparedStatement(sql);
  },

  async batch(statements) {
    const batchArgs = statements.map((s) => ({
      sql: s.sql,
      args: s.params,
    }));
    const results = await client.batch(batchArgs, "write");
    return results.map((res, i) => {
      const sql = statements[i].sql;
      const isSelect = sql.trim().toUpperCase().startsWith("SELECT");
      if (isSelect) {
        return { results: res.rows };
      }
      return { success: true };
    });
  },
};
