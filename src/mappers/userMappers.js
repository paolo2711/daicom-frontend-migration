import { rolDe } from '@/utils/users/roles'

class UserMappers {
    getMap(element) {
        return {
            id: element.id,
            username: element.username,
            first_name: element.first_name,
            last_name: element.last_name,
            es_admin: element.es_admin,
            rol: element.rol,
            rol_nombre: element.rol_nombre,
            a_tu_alcance: element.a_tu_alcance,
            email: element.email,
        }
    }
    putMap(element) {
        return {
            id: element.id,
            username: element.username,
            first_name: element.first_name,
            last_name: element.last_name,
            rol: rolDe(element),
            email: element.email,
        }
    }
}

export default new UserMappers();
