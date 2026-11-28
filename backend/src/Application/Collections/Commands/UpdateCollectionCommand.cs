using Application.Collections.Exceptions;
using Application.Common.Interfaces.Repositories;
using Domain.Collections;
using LanguageExt;
using MediatR;

namespace Application.Collections.Commands;

public record UpdateCollectionCommand : IRequest<Either<CollectionException, Collection>>
{
    public required CollectionId CollectionId { get; init; }
    public required string Name { get; init; }
    public string? Description { get; init; }
}

public class UpdateCollectionCommandHandler(ICollectionRepository collectionRepository)
    : IRequestHandler<UpdateCollectionCommand, Either<CollectionException, Collection>>
{
    public async Task<Either<CollectionException, Collection>> Handle(
        UpdateCollectionCommand request,
        CancellationToken cancellationToken)
    {
        var collectionOption = await collectionRepository.GetById(request.CollectionId, cancellationToken);

        return await collectionOption.MatchAsync(
            collection => CheckNameAndSave(collection, request, cancellationToken),
            () => new CollectionNotFoundException(request.CollectionId));
    }

    private async Task<Either<CollectionException, Collection>> CheckNameAndSave(
        Collection collection,
        UpdateCollectionCommand request,
        CancellationToken cancellationToken)
    {
        var trimmedName = request.Name.Trim();
        var existingWithName = await collectionRepository.GetByName(trimmedName, cancellationToken);

        var nameTakenByOther = existingWithName.Match(
            c => c.Id != collection.Id,
            () => false);

        if (nameTakenByOther)
        {
            return new CollectionAlreadyExistsException(trimmedName);
        }

        try
        {
            collection.UpdateDetails(trimmedName, request.Description);
            return await collectionRepository.Update(collection, cancellationToken);
        }
        catch (Exception ex)
        {
            return new CollectionUnhandledException(collection.Id, ex);
        }
    }
}
