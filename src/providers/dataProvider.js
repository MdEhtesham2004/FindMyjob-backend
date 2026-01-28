import { apiClient } from './authProvider';

// Custom methods for company actions
export const companyActions = {
    approve: async (companyId) => {
        const response = await apiClient.post(`/admin/companies/${companyId}/approve`);
        return response.data;
    },
    reject: async (companyId) => {
        const response = await apiClient.post(`/admin/companies/${companyId}/reject`);
        return response.data;
    }
};

export const dataProvider = {
    getList: async (resource, params) => {
        const { page, perPage } = params.pagination || { page: 1, perPage: 10 };
        const { field, order } = params.sort || {};
        const filter = params.filter || {};

        let url = '';
        if (resource === 'applications') {
            url = '/applications/admin';
        } else if (resource === 'users') {
            url = '/admin/users';
        } else if (resource === 'companies') {
            url = '/admin/companies';
        } else {
            url = `/${resource}`;
        }

        const query = new URLSearchParams({
            page: page.toString(),
            per_page: perPage.toString(),
            ...(field && { sort_by: field, sort_order: order?.toLowerCase() }),
            ...filter
        });

        const response = await apiClient.get(`${url}?${query}`);
        const data = response.data;

        return {
            data: data[resource] || data.applications || data.users || [],
            total: data.total || 0,
        };
    },

    getOne: async (resource, params) => {
        let url;
        if (resource === 'users') {
            url = `/admin/users/${params.id}`;
        } else if (resource === 'companies') {
            url = `/admin/companies/${params.id}`;
        } else {
            url = `/${resource}/${params.id}`;
        }
        const response = await apiClient.get(url);
        return { data: response.data };
    },

    create: async (resource, params) => {
        const response = await apiClient.post(`/${resource}`, params.data);
        return { data: response.data[resource.slice(0, -1)] || response.data };
    },

    update: async (resource, params) => {
        let url;
        if (resource === 'applications') {
            url = `/applications/${params.id}/status`;
        } else if (resource === 'users') {
            url = `/admin/users/${params.id}`;
        } else if (resource === 'companies') {
            url = `/admin/companies/${params.id}`;
        } else {
            url = `/${resource}/${params.id}`;
        }
        const response = await apiClient.put(url, params.data);
        return { data: response.data[resource.slice(0, -1)] || response.data.user || response.data.application || response.data.company || response.data };
    },

    delete: async (resource, params) => {
        let url;
        if (resource === 'users') {
            url = `/admin/users/${params.id}`;
        } else if (resource === 'companies') {
            url = `/admin/companies/${params.id}`;
        } else {
            url = `/${resource}/${params.id}`;
        }
        await apiClient.delete(url);
        return { data: params.previousData };
    },

    deleteMany: async (resource, params) => {
        await Promise.all(params.ids.map(id => {
            let url;
            if (resource === 'users') {
                url = `/admin/users/${id}`;
            } else if (resource === 'companies') {
                url = `/admin/companies/${id}`;
            } else {
                url = `/${resource}/${id}`;
            }
            return apiClient.delete(url);
        }));
        return { data: params.ids };
    },

    getMany: async (resource, params) => {
        const results = await Promise.all(
            params.ids.map(id => apiClient.get(`/${resource}/${id}`))
        );
        return { data: results.map(r => r.data) };
    },

    getManyReference: async (resource, params) => {
        return dataProvider.getList(resource, params);
    },
};
