import axios from "axios";
import authHeader from "@/services/auth-header";


class RoleDataService {
    getAll() {
        return axios.get('roles', {
            headers: authHeader()
        });
    }

    create(data) {
        return axios.post('roles', data, {
            headers: authHeader()
        });
    }

    update(id, data) {
        return axios.put(`roles/${id}`, data, {
            headers: authHeader()
        });
    }

    catalogo() {
        return axios.get('roles/catalogo', {
            headers: authHeader()
        });
    }

    cambiarPermisos(id, codigos) {
        return axios.patch(`roles/${id}`, { codigos }, {
            headers: authHeader()
        });
    }

    delete(id) {
        return axios.delete(`roles/${id}`, {
            headers: authHeader()
        });
    }

}

export default new RoleDataService();