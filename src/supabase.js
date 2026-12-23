class QueryBuilder {
    constructor(table) {
        this.table = table;
        this.action = 'select';
        this.selectCols = '*';
        this.options = {};
        this.filters = [];
        this.payload = null;
        this.isSingle = false;
    }

    select(cols = '*', options = {}) {
        this.selectCols = cols;
        this.options = options;
        return this;
    }

    insert(payload) {
        this.action = 'insert';
        this.payload = payload;
        return this;
    }

    update(payload) {
        this.action = 'update';
        this.payload = payload;
        return this;
    }

    delete() {
        this.action = 'delete';
        return this;
    }

    eq(field, value) {
        this.filters.push({ type: 'eq', field, value });
        return this;
    }

    neq(field, value) {
        this.filters.push({ type: 'neq', field, value });
        return this;
    }

    in(field, value) {
        this.filters.push({ type: 'in', field, value });
        return this;
    }

    or(expr) {
        this.filters.push({ type: 'or', value: expr });
        return this;
    }

    single() {
        this.isSingle = true;
        return this;
    }

    async execute() {
        try {
            const res = await fetch('/api/query', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    table: this.table,
                    action: this.action,
                    select: this.selectCols,
                    filters: this.filters,
                    payload: this.payload,
                    options: this.options
                })
            });
            const json = await res.json();
            if (this.isSingle && Array.isArray(json.data)) {
                json.data = json.data[0] ?? null;
            }
            return json;
        } catch (err) {
            return { data: null, count: null, error: { message: err.message } };
        }
    }

    then(resolve, reject) {
        return this.execute().then(resolve, reject);
    }
}

export const supabase = {
    from(table) {
        return new QueryBuilder(table);
    },
    channel() {
        const ch = {
            on() {
                return ch;
            },
            subscribe() {
                return ch;
            }
        };
        return ch;
    },
    removeChannel() {}
};
