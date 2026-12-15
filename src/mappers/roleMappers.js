class RoleMappers {
    fullMap(element) {
        return {
            id: element.id,
            name: element.name,
            codigos: element.codigos,
            a_tu_alcance: element.a_tu_alcance,
        }
    }
}

export default new RoleMappers();